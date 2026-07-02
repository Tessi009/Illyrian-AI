# Illyrian AI

**Powered by Illyra 1.0** — A lightweight local AI chatbot engine.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Features

- Lightweight (targets ~2GB RAM max)
- Dark mode chat UI
- SSE streaming responses
- In-memory session memory (last 10 messages)
- Rule-based fallback logic
- Modular model routing system (future-ready for Illyra 1.1, Code, Vision)

## Project Structure

```
illyrian-ai/
├── backend/
│   ├── server.js
│   ├── routes/ (chat, health, models)
│   └── core/ (illyra_engine, memory, router)
├── frontend/ (index.html, app.js, styles.css)
├── config/ (system_prompt.txt, models.json)
├── package.json
└── README.md
```

## API Endpoints

| Method | Path      | Description                |
|--------|-----------|----------------------------|
| POST   | /chat     | Send message (SSE stream)  |
| GET    | /health   | Server status              |
| GET    | /models   | Available models           |

## Requirements

- Node.js >= 18
- No Docker, GPU, or cloud dependencies
