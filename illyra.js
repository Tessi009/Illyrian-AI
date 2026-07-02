const express = require('express');
const cors = require('cors');
const path = require('path');
const readline = require('readline');

const chatRouter = require('./backend/routes/chat');
const healthRouter = require('./backend/routes/health');
const modelsRouter = require('./backend/routes/models');
const memory = require('./backend/core/memory');
const IllyraEngine = require('./backend/core/engine');

const PORT = process.env.PORT || 0;
const SESSION_ID = `cli-${Date.now()}`;

async function startServer() {
  const app = express();
  const engine = new IllyraEngine();
  app.locals.engine = engine;
  await engine.load();

  app.use(cors());
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, 'frontend')));
  app.use('/chat', chatRouter);
  app.use('/health', healthRouter);
  app.use('/models', modelsRouter);
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
  });

  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function chat(serverUrl, message) {
  const response = await fetch(`${serverUrl}/chat`, {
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

function printBanner(port) {
  console.log();
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║       Illyrian AI — Illyra 1.0       ║');
  console.log('  ║         Terminal Chat Interface       ║');
  console.log('  ╚══════════════════════════════════════╝');
  console.log();
  console.log(`  Server running on http://localhost:${port}`);
  console.log('  Type your message. Type /exit to quit.\n');
}

async function main() {
  const { server, port } = await startServer();
  const serverUrl = `http://localhost:${port}`;

  printBanner(port);

  const greeting = await chat(serverUrl, 'hello');
  process.stdout.write(`  ${greeting}\n\n`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '  > ',
    terminal: process.stdin.isTTY
  });

  rl.on('line', async (line) => {
    const input = line.trim();

    if (/^\/(exit|quit)$/i.test(input) || /^(exit|quit)$/i.test(input)) {
      console.log('\n  Goodbye. Illyra 1.0 signing off.\n');
      memory.destroy();
      server.close();
      process.exit(0);
    }

    if (!input) {
      if (!rl.closed) rl.prompt();
      return;
    }

    process.stdout.write('  ');
    const response = await chat(serverUrl, input);
    process.stdout.write('\n\n');
    if (!rl.closed) rl.prompt();
  });

  rl.on('SIGINT', () => {
    console.log('\n  Goodbye.\n');
    memory.destroy();
    server.close();
    process.exit(0);
  });

  rl.on('close', () => {
    memory.destroy();
    server.close();
    process.exit(0);
  });

  rl.prompt();
}

main().catch(err => {
  console.error(`\n  [Error] ${err.message}\n`);
  process.exit(1);
});
