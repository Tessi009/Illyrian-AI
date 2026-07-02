const { ipcMain } = require('electron');

module.exports = function (ipcMainInstance) {
  let recognitionActive = false;
  let recognitionInterval = null;

  ipcMainInstance.handle('voice-start', async () => {
    if (recognitionActive) return { status: 'already_active' };
    recognitionActive = true;
    return { status: 'started' };
  });

  ipcMainInstance.handle('voice-stop', async () => {
    recognitionActive = false;
    if (recognitionInterval) {
      clearInterval(recognitionInterval);
      recognitionInterval = null;
    }
    return { status: 'stopped' };
  });

  ipcMainInstance.handle('synthesize', async (event, text) => {
    try {
      const mainWindow = require('electron').BrowserWindow.getAllWindows()[0];
      if (mainWindow) {
        mainWindow.webContents.send('speak-text', text);
      }
      return { status: 'synthesizing' };
    } catch (e) {
      return { status: 'error', error: e.message };
    }
  });

  ipcMainInstance.handle('synthesize-stop', async () => {
    const mainWindow = require('electron').BrowserWindow.getAllWindows()[0];
    if (mainWindow) {
      mainWindow.webContents.send('stop-speech');
    }
    return { status: 'stopped' };
  });
};
