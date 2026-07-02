const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const compression = require('compression');

let mainWindow = null;
let tray = null;
let orbWindow = null;
let expressServer = null;

const BACKEND_PORT = process.env.PORT || 3000;

function createExpressServer() {
  return new Promise((resolve, reject) => {
    const serverApp = express();

    const chatRouter = require('../backend/routes/chat');
    const healthRouter = require('../backend/routes/health');
    const modelsRouter = require('../backend/routes/models');
    const memory = require('../backend/core/memory');
    const IllyraEngine = require('../backend/core/engine');

    const engine = new IllyraEngine();
    serverApp.locals.engine = engine;

    serverApp.use(compression({ level: 6, threshold: 1024 }));
    serverApp.use(cors());
    serverApp.use(express.json({ limit: '10kb' }));

    const buildPath = path.join(__dirname, '..', 'frontend', 'out');
    const frontendPath = path.join(__dirname, '..', 'frontend');
    const staticPath = fs.existsSync(buildPath) ? buildPath : frontendPath;
    const publicPath = path.join(__dirname, '..', 'frontend', 'public');

    serverApp.use(express.static(staticPath, { maxAge: '7d', etag: true }));
    if (staticPath !== publicPath && fs.existsSync(publicPath)) {
      serverApp.use(express.static(publicPath, { maxAge: '7d' }));
    }

    serverApp.use('/chat', chatRouter);
    serverApp.use('/health', healthRouter);
    serverApp.use('/models', modelsRouter);

    serverApp.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not found' });
      }
      res.sendFile(path.join(staticPath, 'index.html'));
    });

    serverApp.use((err, req, res, next) => {
      console.error('  Server error:', err.message);
      if (res.headersSent) return next(err);
      res.status(500).json({ error: 'Internal server error' });
    });

    engine.load().then(() => {
      expressServer = serverApp.listen(BACKEND_PORT, () => {
        console.log(`  Backend server running on http://localhost:${BACKEND_PORT}`);
        resolve(expressServer);
      });
    }).catch((err) => {
      console.error('  Engine failed to load:', err.message);
      expressServer = serverApp.listen(BACKEND_PORT, () => {
        console.log(`  Backend server running (fallback) on http://localhost:${BACKEND_PORT}`);
        resolve(expressServer);
      });
    });
  });
}

function createMainWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: Math.min(1200, width),
    height: Math.min(800, height),
    minWidth: 800,
    minHeight: 600,
    frame: true,
    title: 'Illyrian AI',
    icon: path.join(__dirname, '..', 'logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    backgroundColor: '#0a0a0f',
    show: false,
  });

  mainWindow.loadURL(`http://localhost:${BACKEND_PORT}`);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (e) => {
    if (tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createOrbWindow() {
  orbWindow = new BrowserWindow({
    width: 120,
    height: 120,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  });

  orbWindow.loadURL(`http://localhost:${BACKEND_PORT}/orb.html`);

  orbWindow.on('closed', () => {
    orbWindow = null;
  });
}

function showOrb() {
  if (orbWindow) {
    orbWindow.show();
    orbWindow.focus();
  }
}

function hideOrb() {
  if (orbWindow) {
    orbWindow.hide();
  }
}

function createTray() {
  const iconPath = path.join(__dirname, '..', 'logo1.png');
  let icon;
  try {
    icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  } catch {
    icon = nativeImage.createEmpty();
  }

  tray = new Tray(icon);
  tray.setToolTip('Illyrian AI');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Illyrian AI',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Show Floating Orb',
      click: () => showOrb(),
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        tray = null;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function registerIpcHandlers() {
  require('./ipc/voice')(ipcMain);
  require('./ipc/automation')(ipcMain);
  require('./ipc/settings')(ipcMain);

  ipcMain.handle('notify', async (_event, { title, body }) => {
    if (Notification.isSupported()) {
      const notification = new Notification({ title, body, icon: path.join(__dirname, '..', 'logo1.png') });
      notification.show();
      notification.on('click', () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      });
    }
  });

  ipcMain.handle('get-app-version', () => app.getVersion());
  ipcMain.handle('platform', () => process.platform);

  ipcMain.handle('toggle-orb', (_event, show) => {
    if (show) {
      showOrb();
    } else {
      hideOrb();
    }
  });

  ipcMain.handle('minimize-window', () => mainWindow?.minimize());
  ipcMain.handle('maximize-window', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.handle('close-window', () => mainWindow?.close());
}

app.whenReady().then(async () => {
  process.env.ELECTRON_RUN = '1';
  await createExpressServer();
  registerIpcHandlers();
  createTray();
  createMainWindow();

  app.on('activate', () => {
    if (mainWindow) {
      mainWindow.show();
    } else {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && !tray) {
    app.quit();
  }
});

app.on('before-quit', () => {
  tray = null;
  if (expressServer) {
    expressServer.close();
  }
});
