const readline = require('readline');

const SERVER = process.env.SERVER_URL || 'http://localhost:3000';
const SESSION_ID = `cli-${Date.now()}`;

function printBanner() {
  console.log();
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║       Illyrian AI — Illyra 1.0       ║');
  console.log('  ║         Terminal Chat Interface       ║');
  console.log('  ╚══════════════════════════════════════╝');
  console.log();
  console.log('  Type your message. Type /exit to quit.\n');
}

async function chat(message) {
  const response = await fetch(`${SERVER}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId: SESSION_ID })
  });

  if (!response.ok) {
    const err = await response.json();
    return `[Error] ${err.error || 'Request failed.'}`;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.done) break;
          if (data.token) {
            fullText += data.token;
            process.stdout.write(data.token);
          }
        } catch (e) {}
      }
    }
  }

  return fullText;
}

async function main() {
  printBanner();

  const greeting = await chat('hello');
  process.stdout.write(`  ${greeting}\n\n`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '  > ',
    terminal: process.stdin.isTTY
  });

  rl.on('line', async (line) => {
    const input = line.trim();

    if (input.toLowerCase() === '/exit' || input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
      console.log('\n  Goodbye. Illyra 1.0 signing off.\n');
      process.exit(0);
    }

    if (!input) {
      if (!rl.closed) rl.prompt();
      return;
    }

    process.stdout.write('  ');
    const response = await chat(input);
    process.stdout.write('\n\n');
    if (!rl.closed) rl.prompt();
  });

  rl.on('SIGINT', () => {
    console.log('\n  Goodbye.\n');
    process.exit(0);
  });

  rl.on('close', () => {
    process.exit(0);
  });

  rl.prompt();
}

main().catch(err => {
  console.error(`\n  [Error] ${err.message}`);
  console.error('  Is the server running? Try: npm run dev\n');
  process.exit(1);
});
