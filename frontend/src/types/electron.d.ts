interface ElectronAPI {
  notify: (title: string, body: string) => Promise<void>;
  getAppVersion: () => Promise<string>;
  getPlatform: () => Promise<string>;
  toggleOrb: (show: boolean) => Promise<void>;
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  voiceStart: () => Promise<{ status: string }>;
  voiceStop: () => Promise<{ status: string }>;
  voiceOnResult: (callback: (text: string) => void) => () => void;
  voiceOnError: (callback: (error: string) => void) => () => void;
  onSpeak: (callback: (text: string) => void) => () => void;
  onStopSpeech: (callback: () => void) => () => void;
  synthesize: (text: string) => Promise<{ status: string }>;
  synthesizeStop: () => Promise<{ status: string }>;
  readFile: (filePath: string) => Promise<{ content?: string; error?: string }>;
  writeFile: (filePath: string, content: string) => Promise<{ success?: boolean; error?: string }>;
  listDirectory: (dirPath: string) => Promise<{ items?: any[]; error?: string }>;
  getSettings: () => Promise<Record<string, any>>;
  setSetting: (key: string, value: any) => Promise<{ success: boolean }>;
  getWakeWordEnabled: () => Promise<boolean>;
  setWakeWordEnabled: (enabled: boolean) => Promise<{ success: boolean }>;
  getTtsEnabled: () => Promise<boolean>;
  setTtsEnabled: (enabled: boolean) => Promise<{ success: boolean }>;
  getAutoOrb: () => Promise<boolean>;
  setAutoOrb: (enabled: boolean) => Promise<{ success: boolean }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
