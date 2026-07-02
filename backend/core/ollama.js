'use strict';

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:1.5b';

class OllamaClient {
  constructor(baseUrl = OLLAMA_HOST) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async _request(method, path, body) {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(120000)
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Ollama ${res.status}: ${text.slice(0, 200)}`);
    }
    return res;
  }

  async listModels() {
    const res = await this._request('GET', '/api/tags');
    const data = await res.json();
    return data.models || [];
  }

  async chatStream({ messages, model = DEFAULT_MODEL, options = {} }) {
    const res = await this._request('POST', '/api/chat', {
      model,
      messages,
      stream: true,
      options: {
        temperature: options.temperature ?? 0.7,
        top_p: options.top_p ?? 0.9,
        ...options
      }
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;
              try {
                const data = JSON.parse(trimmed);
                if (data.message && data.message.content) {
                  controller.enqueue(data.message.content);
                }
                if (data.done) {
                  controller.close();
                  return;
                }
              } catch (e) {
                // skip malformed lines
              }
            }
          }
          // if stream ends without done flag, close cleanly
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      }
    });

    return stream;
  }

  async chat({ messages, model = DEFAULT_MODEL, options = {} }) {
    const res = await this._request('POST', '/api/chat', {
      model,
      messages,
      stream: false,
      options: {
        temperature: options.temperature ?? 0.7,
        top_p: options.top_p ?? 0.9,
        ...options
      }
    });

    const data = await res.json();
    return data.message?.content || '';
  }

  async isAvailable() {
    try {
      await this._request('HEAD', '/');
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = OllamaClient;
