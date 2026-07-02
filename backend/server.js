const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const compression = require('compression');

const chatRouter = require('./routes/chat');
const healthRouter = require('./routes/health');
const modelsRouter = require('./routes/models');
const memory = require('./core/memory');
const IllyraEngine = require('./core/engine');

const app = express();
const PORT = process.env.PORT || 3000;

const engine = new IllyraEngine();
app.locals.engine = engine;

app.use(compression({ level: 6, threshold: 1024 }));
app.use(cors());
app.use(express.json({ limit: '10kb' }));

const buildPath = path.join(__dirname, '..', 'frontend', 'out');
const frontendPath = path.join(__dirname, '..', 'frontend');
const staticPath = fs.existsSync(buildPath) ? buildPath : frontendPath;
const publicPath = path.join(__dirname, '..', 'frontend', 'public');
app.use(express.static(staticPath, { maxAge: '7d', etag: true, lastModified: true }));
if (staticPath !== publicPath && fs.existsSync(publicPath)) {
  app.use(express.static(publicPath, { maxAge: '7d' }));
}

app.use('/chat', chatRouter);
app.use('/health', healthRouter);
app.use('/models', modelsRouter);

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(staticPath, 'index.html'));
});

app.use((err, req, res, next) => {
  console.error('  Server error:', err.message);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  try {
    await engine.load();

    const server = app.listen(PORT, () => {
      console.log(`\n  Illyrian AI — Illyra 1.0`);
      console.log(`  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500`);
      console.log(`  Server running on http://localhost:${PORT}`);
      console.log(`  Static: ${staticPath}\n`);
    });

    function shutdown() {
      console.log('\n  Shutting down...');
      memory.destroy();
      server.close(() => {
        if (!process.env.ELECTRON_RUN) {
          process.exit(0);
        }
      });
    }

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    process.on('uncaughtException', (err) => {
      console.error('  Uncaught exception:', err.message);
    });
    process.on('unhandledRejection', (reason) => {
      console.error('  Unhandled rejection:', reason);
    });

    return server;
  } catch (err) {
    console.error('Failed to start:', err.message);
    if (!process.env.ELECTRON_RUN) {
      process.exit(1);
    }
    throw err;
  }
}

if (!process.env.ELECTRON_RUN) {
  start();
}

module.exports = { app, start };
