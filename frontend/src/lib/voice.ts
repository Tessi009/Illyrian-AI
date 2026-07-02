export interface VoiceCallbacks {
  onResult: (text: string) => void;
  onInterimResult?: (text: string) => void;
  onError: (error: string) => void;
  onStateChange: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
}

export class VoiceService {
  private recognition: any = null;
  private synthesis: SpeechSynthesisUtterance | null = null;
  private callbacks: VoiceCallbacks | null = null;
  private isListening = false;
  private wakeWordEnabled = false;
  private wakeWordListening = false;
  private wakeWordTimeout: ReturnType<typeof setTimeout> | null = null;
  private orbWindow: Window | null = null;
  private wakeRecognition: any = null;

  private readonly WAKE_WORD = 'hello illyrian';

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
      }

      if (window.speechSynthesis) {
        window.speechSynthesis.getVoices();
      }
    }
  }

  setCallbacks(callbacks: VoiceCallbacks) {
    this.callbacks = callbacks;
  }

  setOrbWindow(win: Window | null) {
    this.orbWindow = win;
  }

  private sendOrbState(state: 'idle' | 'listening' | 'thinking' | 'speaking') {
    try {
      this.orbWindow?.postMessage({ type: 'orb-state', state }, '*');
    } catch {}
    this.callbacks?.onStateChange(state);
  }

  setWakeWordEnabled(enabled: boolean) {
    this.wakeWordEnabled = enabled;
    if (enabled && !this.isListening) {
      this.startWakeWordDetection();
    } else if (!enabled) {
      this.stopWakeWordDetection();
    }
  }

  private startWakeWordDetection() {
    if (this.wakeWordListening || !this.recognition) return;
    this.wakeWordListening = true;

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const wakeRecognition = new SpeechRecognition();
      wakeRecognition.continuous = true;
      wakeRecognition.interimResults = true;
      wakeRecognition.lang = 'en-US';

      wakeRecognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript.toLowerCase().trim();
          if (event.results[i].isFinal && transcript.includes(this.WAKE_WORD)) {
            this.sendOrbState('listening');
            if (this.callbacks?.onResult) {
              this.callbacks.onResult('');
            }
            this.stopWakeWordDetection();
            setTimeout(() => this.startWakeWordDetection(), 5000);
          }
        }
      };

      wakeRecognition.onerror = () => {
        this.wakeWordTimeout = setTimeout(() => this.startWakeWordDetection(), 2000);
      };

      wakeRecognition.start();
      this.wakeRecognition = wakeRecognition;

      this.wakeWordTimeout = setTimeout(() => {
        try { this.wakeRecognition?.stop(); } catch {}
        this.startWakeWordDetection();
      }, 30000);
    } catch {
      this.wakeWordTimeout = setTimeout(() => this.startWakeWordDetection(), 2000);
    }
  }

  private stopWakeWordDetection() {
    this.wakeWordListening = false;
    try {
      this.wakeRecognition?.stop();
    } catch {}
    this.wakeRecognition = null;
    if (this.wakeWordTimeout) {
      clearTimeout(this.wakeWordTimeout);
      this.wakeWordTimeout = null;
    }
  }

  async startListening(): Promise<void> {
    if (!this.recognition) {
      this.callbacks?.onError('Speech recognition not supported in this browser.');
      return;
    }

    if (this.isListening) return;
    this.isListening = true;
    this.stopWakeWordDetection();

    this.sendOrbState('listening');

    this.recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (final) {
        this.callbacks?.onResult(final.trim());
      }
      if (interim && this.callbacks?.onInterimResult) {
        this.callbacks.onInterimResult(interim.trim());
      }
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      this.sendOrbState('idle');
      this.callbacks?.onError(`Recognition error: ${event.error}`);
      if (this.wakeWordEnabled) {
        this.startWakeWordDetection();
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.sendOrbState('idle');
      if (this.wakeWordEnabled) {
        this.startWakeWordDetection();
      }
    };

    try {
      this.recognition.start();
    } catch (e) {
      this.isListening = false;
      this.callbacks?.onError('Failed to start speech recognition.');
    }
  }

  stopListening(): void {
    this.isListening = false;
    try {
      this.recognition?.stop();
    } catch {}
    this.sendOrbState('idle');
    if (this.wakeWordEnabled) {
      this.startWakeWordDetection();
    }
  }

  speak(text: string, onEnd?: () => void): void {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    this.synthesis = new SpeechSynthesisUtterance(text);
    this.synthesis.rate = parseFloat(localStorage.getItem('voiceSpeed') || '1.0');
    this.synthesis.pitch = parseFloat(localStorage.getItem('voicePitch') || '1.0');
    this.synthesis.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes('Microsoft Zira') || v.name.includes('Google UK Female') || v.name.includes('Samantha')
    );
    if (preferred) {
      this.synthesis.voice = preferred;
    }

    this.sendOrbState('speaking');

    this.synthesis.onend = () => {
      this.sendOrbState('idle');
      onEnd?.();
    };

    this.synthesis.onerror = () => {
      this.sendOrbState('idle');
      onEnd?.();
    };

    window.speechSynthesis.speak(this.synthesis);
  }

  stopSpeaking(): void {
    window.speechSynthesis?.cancel();
    this.sendOrbState('idle');
  }

  isSupported(): boolean {
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  isRecognitionActive(): boolean {
    return this.isListening;
  }

  destroy(): void {
    this.stopListening();
    this.stopSpeaking();
    this.stopWakeWordDetection();
  }
}

export const voiceService = new VoiceService();
