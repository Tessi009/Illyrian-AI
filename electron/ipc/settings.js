const fs = require('fs');
const path = require('path');

const SETTINGS_PATH = path.join(__dirname, '..', '..', 'data', 'settings.json');

function loadSettings() {
  try {
    if (fs.existsSync(SETTINGS_PATH)) {
      return JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf-8'));
    }
  } catch (e) {
    console.error('Settings load error:', e.message);
  }
  return getDefaults();
}

function saveSettings(settings) {
  try {
    const dir = path.dirname(SETTINGS_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2), 'utf-8');
  } catch (e) {
    console.error('Settings save error:', e.message);
  }
}

function getDefaults() {
  return {
    wakeWordEnabled: true,
    ttsEnabled: true,
    autoOrb: true,
    theme: 'dark',
    voiceSpeed: 1.0,
    voicePitch: 1.0,
  };
}

let settingsCache = null;

module.exports = function (ipcMainInstance) {
  ipcMainInstance.handle('get-settings', async () => {
    if (!settingsCache) {
      settingsCache = loadSettings();
    }
    return { ...settingsCache };
  });

  ipcMainInstance.handle('set-setting', async (event, key, value) => {
    if (!settingsCache) {
      settingsCache = loadSettings();
    }
    settingsCache[key] = value;
    saveSettings(settingsCache);
    return { success: true };
  });

  ipcMainInstance.handle('get-wake-word-enabled', async () => {
    if (!settingsCache) settingsCache = loadSettings();
    return settingsCache.wakeWordEnabled;
  });

  ipcMainInstance.handle('set-wake-word-enabled', async (event, enabled) => {
    if (!settingsCache) settingsCache = loadSettings();
    settingsCache.wakeWordEnabled = enabled;
    saveSettings(settingsCache);
    return { success: true };
  });

  ipcMainInstance.handle('get-tts-enabled', async () => {
    if (!settingsCache) settingsCache = loadSettings();
    return settingsCache.ttsEnabled;
  });

  ipcMainInstance.handle('set-tts-enabled', async (event, enabled) => {
    if (!settingsCache) settingsCache = loadSettings();
    settingsCache.ttsEnabled = enabled;
    saveSettings(settingsCache);
    return { success: true };
  });

  ipcMainInstance.handle('get-auto-orb', async () => {
    if (!settingsCache) settingsCache = loadSettings();
    return settingsCache.autoOrb;
  });

  ipcMainInstance.handle('set-auto-orb', async (event, enabled) => {
    if (!settingsCache) settingsCache = loadSettings();
    settingsCache.autoOrb = enabled;
    saveSettings(settingsCache);
    return { success: true };
  });
};
