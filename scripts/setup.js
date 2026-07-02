'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REQUIRED_DIRS = ['data', 'models', 'config', 'backend', 'frontend'];

async function main() {
  console.log('\n  Illyra 1.0 — Setup\n');

  // Check directories
  for (const dir of REQUIRED_DIRS) {
    const dirPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      console.log(`  ✓ Created ${dir}/`);
    }
  }

  // Check Ollama
  try {
    execSync('ollama --version', { stdio: 'pipe' });
    console.log('  ✓ Ollama is installed');
  } catch {
    console.log('  ⚠ Ollama not found. Install from https://ollama.com');
    console.log('  Then run: ollama pull qwen2.5:1.5b');
    return;
  }

  // Check Qwen model
  try {
    const output = execSync('ollama list', { stdio: 'pipe', encoding: 'utf-8' });
    if (output.includes('qwen2.5')) {
      console.log('  ✓ Qwen2.5 1.5B model is available');
    } else {
      console.log('  → Pulling Qwen2.5 1.5B...');
      execSync('ollama pull qwen2.5:1.5b', { stdio: 'inherit' });
      console.log('  ✓ Qwen2.5 1.5B downloaded');
    }
  } catch {
    console.log('  ⚠ Could not check Ollama models');
    console.log('  Run: ollama pull qwen2.5:1.5b');
  }

  // Final
  console.log('\n  ✓ Setup complete');
  console.log('  Run: npm start\n');
}

main().catch(e => {
  console.error('  Setup error:', e.message);
  process.exit(1);
});
