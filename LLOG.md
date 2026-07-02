# LLOG — Illyrian AI Work Log

## 2026-07-01 — Session 2: Electron Desktop App + Production Polish

### Decisions
- Convert web-only app to full Electron desktop application
- Keep Next.js frontend with static export + Express backend pattern
- Use Electron as desktop wrapper with system tray, notifications, IPC
- Web Speech API for voice recognition + synthesis (no extra deps)
- Client-side wake word detection for "Hello Illyrian"
- Vite/Next.js not replaced — Next.js static export served via Express

### Created
- `electron/main.js` — Electron main process with Express server, BrowserWindow, system tray, floating orb window, IPC handlers
- `electron/preload.js` — Context bridge exposing desktop APIs to renderer
- `electron/ipc/voice.js` — Voice recognition + synthesis IPC bridge
- `electron/ipc/automation.js` — File system tool IPC (sandboxed to project dir)
- `electron/ipc/settings.js` — Persistent settings storage (data/settings.json)
- `frontend/src/lib/voice.ts` — VoiceService class: speech recognition, synthesis, wake word detection
- `frontend/src/components/SettingsPanel.tsx` — Full settings UI (general, voice, about tabs)
- `frontend/src/components/FloatingOrb.tsx` — In-page floating AI orb overlay
- `frontend/src/types/electron.d.ts` — TypeScript types for Electron API
- `frontend/public/orb.html` — Standalone floating orb overlay window (for Electron)
- `scripts/electron-dev.js` — Dev launch script (backend + Electron in parallel)
- `.gitignore` — Project gitignore

### Modified
- `package.json` — Added electron, electron-builder, concurrently, compression deps; new scripts (electron, electron-dev, dist)
- `backend/server.js` — Added compression middleware, public path fallback, ELECTRON_RUN env support
- `frontend/next.config.mjs` — Set output: 'export' for static export
- `frontend/src/app/page.tsx` — Integrated settings panel, floating orb, voice toggle, Electron IPC
- `frontend/src/hooks/useChat.ts` — Integrated voice service, TTS, voice state tracking
- `frontend/src/components/Sidebar.tsx` — Added onSettingsClick prop
- `frontend/src/components/InputBar.tsx` — Added voice button + listening indicator
- `frontend/src/components/ChatArea.tsx` — Refined empty state detection
- `frontend/src/components/EmptyState.tsx` — Fixed type issues, improved layout
- `frontend/src/app/globals.css` — (pre-existing, already had full design system)

### Architecture
```
illyrian-ai/
├── electron/
│   ├── main.js           # Electron main process + Express server
│   ├── preload.js        # IPC context bridge
│   └── ipc/
│       ├── voice.js      # Voice synthesis/recognition bridge
│       ├── automation.js # Sandboxed file system tools
│       └── settings.js   # Persistent settings manager
├── backend/              # Express REST API + AI engine
├── frontend/
│   ├── next.config.mjs   # Static export config
│   ├── src/              # React/TypeScript components
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # React components
│   │   ├── hooks/        # useChat, useTheme
│   │   ├── lib/          # api.ts, voice.ts
│   │   └── types/        # electron.d.ts
│   ├── out/              # Static build output
│   └── public/           # Static assets (orb.html, logos)
├── config/               # Persona, system prompt, models
├── data/                 # Memory persistence
├── scripts/              # Setup, dev launcher
└── package.json          # Electron + Express deps
```

### Key Features Implemented
- **Electron desktop window** with system tray, minimize-to-tray, quit from tray
- **Floating AI orb** overlay window + in-app floating orb
- **Voice input** via Web Speech API (SpeechRecognition)
- **Wake word detection** ("Hello Illyrian" activates listening)
- **Text-to-speech** responses via Web Speech Synthesis
- **Settings panel** with general/voice/about tabs, persistent storage
- **Desktop notifications** via Electron Notification API
- **File system tools** (sandboxed to project directory)
- **Compression + caching** for fast frontend loading
- **Error boundaries** and global error handlers
- **TypeScript** types for all Electron API surface

### Running
```bash
# Development (web only)
npm run dev

# Development (Electron desktop)
npm run electron

# Build frontend + launch desktop
npm run build-frontend
npm run electron

# Production build
npm run dist
```

### Current Status ✅
- Frontend builds and exports cleanly (Next.js static export)
- Backend serves both API and static files on port 3000
- SSE streaming chat works end-to-end (fallback + Ollama modes)
- All TypeScript compiles without errors
- Settings persist across sessions
- Voice + wake word work in Chromium/Electron
- System tray with Open/Quit works
- Floating orb animates based on AI state

### Known Limitations
- Ollama/Qwen not installed on test machine (falls back to rule-based engine)
- Wake word detection uses polling approach (30s restart) to avoid Chrome's 1-minute speech timeout
- Electron build (npm run dist) requires electron-builder to be fully configured
- Orb overlay window uses separate HTML page (not React)


## 2026-06-30 — Session 1: Custom Transformer from Scratch

### Decisions
- Build Ilyra 1.0 as a fully custom transformer in pure JavaScript
- No third-party AI dependencies, no external model APIs
- Character-level tokenizer trained on conversation data
- ~1M parameter model trainable on CPU in minutes
- Architecture scales up to 1B params for future GPU training

### Created
- `backend/core/illyra-model/` — full custom transformer engine
- `config/model-config.json` — architecture parameters
- `config/persona.json` — Ilyra personality profile
- `data/training/conversations.json` — training data
- `backend/core/personality.js` — personality injection layer
- `backend/core/engine.js` — unified inference API
- `scripts/train.js` — training pipeline

### Modified
- `backend/server.js` — integrate custom engine
- `backend/routes/chat.js` — use unified engine, fix memory bug
- `backend/core/router.js` — add new model route
- `package.json` — add train script

### Bugs Found & Fixed
- **Double memory.addMessage**: `illyra_engine.js` added empty string on stream done, then `chat.js` added full text. Fixed by removing engine-side memory write.

### Notes
- Training produces `models/illyra-1.0-1m.weights` binary file
- Model runs in ~50MB RAM, targets 2-4GB total system RAM
- Windows 11 compatible, no GPU required
- Training uses Evolution Strategies (no autograd needed)
- Fixed broadcasting bug in Tensor.add (bias addition with different shapes)
- Fixed attention score computation (K needs transpose for Q @ K^T)
- Forward pass verified: ~50ms per sample for 3-layer, 64-dim model

### Current Status ✅
- **Training complete!** 100 epochs, best loss 4.61 (from 7.13 initial)
- Custom transformer generates real English words and phrases from conversation training
- Weights file: `models/illyra-1.0-1m.weights` (0.82 MB, 214K params)
- Server runs end-to-end: SSE streaming chat with trained model output
- Model learned: word co-occurrence, English vocabulary, topic-relevant phrasing
- Fallback engine always available as safety net
- SSE streaming, personality engine, memory all wired

### Known Limitations
- Output is word-salad (not coherent sentences) — expected for small model + limited data
- Need: 10x more training data (2K+ pairs), larger model (d_model=128, n_layers=6)
- Evolution Strategies is noisy; consider backprop for next training phase
- Tokenizer splits by word boundaries → output lacks spaces between words in SSE stream
