export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  id: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onDone: (fullText: string) => void;
  onError: (error: string) => void;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export async function sendChatMessage(
  message: string,
  sessionId: string,
  callbacks: StreamCallbacks
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sessionId }),
    });
  } catch (err) {
    callbacks.onError('Network error. Check if the server is running.');
    return;
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' }));
    callbacks.onError(err.error || 'Something went wrong.');
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError('No response stream available.');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.done) {
              callbacks.onDone(fullText);
              return;
            }
            if (data.token) {
              fullText += data.token;
              callbacks.onToken(data.token);
            }
          } catch {
            // skip malformed JSON lines
          }
        }
      }
    }
  } catch (err) {
    callbacks.onError('Stream interrupted. Connection may have been lost.');
    return;
  }

  callbacks.onDone(fullText);
}
