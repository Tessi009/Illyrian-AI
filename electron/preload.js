const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  notify: (title, body) => ipcRenderer.invoke('notify', { title, body }),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getPlatform: () => ipcRenderer.invoke('platform'),
  toggleOrb: (show) => ipcRenderer.invoke('toggle-orb', show),
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),

  voiceStart: () => ipcRenderer.invoke('voice-start'),
  voiceStop: () => ipcRenderer.invoke('voice-stop'),
  voiceOnResult: (callback) => {
    const handler = (_event, text) => callback(text);
    ipcRenderer.on('voice-result', handler);
    return () => ipcRenderer.removeListener('voice-result', handler);
  },
  voiceOnError: (callback) => {
    const handler = (_event, error) => callback(error);
    ipcRenderer.on('voice-error', handler);
    return () => ipcRenderer.removeListener('voice-error', handler);
  },

  onSpeak: (callback) => {
    const handler = (_event, text) => callback(text);
    ipcRenderer.on('speak-text', handler);
    return () => ipcRenderer.removeListener('speak-text', handler);
  },
  onStopSpeech: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('stop-speech', handler);
    return () => ipcRenderer.removeListener('stop-speech', handler);
  },

  synthesize: (text) => ipcRenderer.invoke('synthesize', text),
  synthesizeStop: () => ipcRenderer.invoke('synthesize-stop'),

  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  listDirectory: (dirPath) => ipcRenderer.invoke('list-directory', dirPath),

  getSettings: () => ipcRenderer.invoke('get-settings'),
  setSetting: (key, value) => ipcRenderer.invoke('set-setting', key, value),
  getWakeWordEnabled: () => ipcRenderer.invoke('get-wake-word-enabled'),
  setWakeWordEnabled: (enabled) => ipcRenderer.invoke('set-wake-word-enabled', enabled),
  getTtsEnabled: () => ipcRenderer.invoke('get-tts-enabled'),
  setTtsEnabled: (enabled) => ipcRenderer.invoke('set-tts-enabled', enabled),
  getAutoOrb: () => ipcRenderer.invoke('get-auto-orb'),
  setAutoOrb: (enabled) => ipcRenderer.invoke('set-auto-orb', enabled),
});
