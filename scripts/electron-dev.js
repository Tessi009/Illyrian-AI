const { spawn } = require('child_process');
const path = require('path');

async function main() {
  const projectRoot = path.join(__dirname, '..');

  console.log('Starting Illyrian AI backend server...');

  const server = spawn('node', ['backend/server.js'], {
    cwd: projectRoot,
    env: { ...process.env, ELECTRON_RUN: '1' },
    stdio: 'pipe',
  });

  server.stdout.on('data', (data) => process.stdout.write(data));
  server.stderr.on('data', (data) => process.stderr.write(data));

  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log('Starting Electron...');

  const electron = spawn(
    path.join(projectRoot, 'node_modules', '.bin', 'electron'),
    [projectRoot],
    {
      cwd: projectRoot,
      env: { ...process.env, ELECTRON_RUN: '1' },
      stdio: 'inherit',
    }
  );

  electron.on('close', (code) => {
    console.log(`Electron exited with code ${code}`);
    server.kill();
    process.exit(code || 0);
  });

  process.on('SIGINT', () => {
    electron.kill();
    server.kill();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('Launch error:', err.message);
  process.exit(1);
});
