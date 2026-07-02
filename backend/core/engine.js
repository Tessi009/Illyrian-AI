'use strict';

const OllamaClient = require('./ollama');
const PersonalityEngine = require('./personality');
const memory = require('./memory');
const tools = require('./tools');

class IllyraEngine {
  constructor() {
    this.ollama = new OllamaClient();
    this.personality = new PersonalityEngine();
    this.ready = false;
    this.fallbackMode = false;
    this.ollamaAvailable = false;
  }

  async load() {
    try {
      this.ollamaAvailable = await this.ollama.isAvailable();
      if (!this.ollamaAvailable) {
        console.log('  Ollama not reachable at', process.env.OLLAMA_HOST || 'http://127.0.0.1:11434');
        console.log('  Make sure Ollama is running and Qwen2.5 1.5B is pulled');
        this.fallbackMode = true;
      } else {
        const models = await this.ollama.listModels();
        const hasQwen = models.some(m =>
          m.name && m.name.includes('qwen2.5')
        );
        if (!hasQwen) {
          console.log('  Qwen2.5 1.5B not found. Run: ollama pull qwen2.5:1.5b');
          this.fallbackMode = true;
        } else {
          this.ready = true;
        }
      }
    } catch (e) {
      console.error('  Engine init error:', e.message);
      this.fallbackMode = true;
    }

    if (this.ready) {
      console.log('  Illyra 1.0: Ready (Qwen2.5 1.5B via Ollama)');
    } else {
      console.log('  Illyra 1.0: Fallback mode active');
    }
  }

  _buildMessages(userMessage, sessionId) {
    const history = memory.getHistory(sessionId, 20);
    const prefs = memory.getPreferences(sessionId);
    const summary = memory.getSummary(sessionId);
    const projectCtx = memory.getAllProjectContexts();
    const currentProject = Object.values(projectCtx)[0] || null;

    const systemPrompt = this.personality.buildSystemPrompt({
      userName: prefs.name || null,
      memoryContext: summary,
      preferences: prefs,
      currentProject: currentProject?.name || null
    });

    const messages = [{ role: 'system', content: systemPrompt }];

    for (const msg of history.slice(-10)) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({ role: msg.role, content: msg.content });
      }
    }

    messages.push({ role: 'user', content: userMessage });

    return messages;
  }

  async *streamResponse(userMessage, sessionId) {
    if (this.fallbackMode || !this.ready) {
      const response = this._fallbackResponse(userMessage);
      for (const char of response) {
        yield char;
      }
      return;
    }

    memory.addMessage(sessionId, 'user', userMessage);

    let fullResponse = '';

    try {
      const messages = this._buildMessages(userMessage, sessionId);
      const stream = await this.ollama.chatStream({ messages });

      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          fullResponse += value;
          yield value;
        }
      }

      if (fullResponse.trim()) {
        memory.addMessage(sessionId, 'assistant', fullResponse.trim());
      }
    } catch (e) {
      console.error('  Generation error:', e.message);
      const fallback = this._fallbackResponse(userMessage);
      for (const char of fallback) {
        yield char;
      }
    }
  }

  async generateResponse(userMessage, sessionId) {
    let result = '';
    for await (const chunk of this.streamResponse(userMessage, sessionId)) {
      result += chunk;
    }
    return result;
  }

  _fallbackResponse(input) {
    const trimmed = input.trim().toLowerCase();

    if (/^(hello|hi|hey|greetings)/i.test(trimmed)) {
      return 'Hello. I am Illyra 1.0. How may I assist you?';
    }
    if (/^(who|what) (are|is) (you|ilyra)/i.test(trimmed)) {
      return 'I am Illyra 1.0, the core intelligence of Illyrian AI. I am precise, structured, and efficient. I am built to be yours.';
    }
    if (/^(thank|thanks)/i.test(trimmed)) {
      return 'You are welcome. I am here to help.';
    }
    if (/^(bye|goodbye|exit)/i.test(trimmed)) {
      return 'Goodbye. Illyra 1.0 signing off.';
    }
    if (/^(what can you do|help|capabilities)/i.test(trimmed)) {
      return 'I can answer questions, reason through problems, and assist with structured thinking. I am built to be fast, personal, and entirely yours.';
    }

    return 'I am processing your input. Please provide more details so I can assist you effectively.';
  }

  async executeTool(toolName, params) {
    return tools.executeTool(toolName, params);
  }

  getStatus() {
    return {
      ready: this.ready,
      fallbackMode: this.fallbackMode,
      ollamaAvailable: this.ollamaAvailable,
      model: 'qwen2.5:1.5b',
      sessions: memory.getAllSessions().length
    };
  }
}

module.exports = IllyraEngine;
