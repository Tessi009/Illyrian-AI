const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const SESSION_ID = 'default';

function appendMessage(role, content) {
  const div = document.createElement('div');
  div.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;

  const bubble = document.createElement('div');
  bubble.className = `max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
    role === 'user'
      ? 'bg-purple-600 text-white rounded-br-md'
      : 'bg-gray-800 text-gray-100 rounded-bl-md'
  }`;

  if (role === 'assistant') {
    const name = document.createElement('div');
    name.className = 'text-xs text-purple-400 mb-1 font-medium';
    name.textContent = 'Illyra 1.0';
    bubble.appendChild(name);
  }

  const text = document.createElement('div');
  text.className = 'message-content';
  text.textContent = content;
  bubble.appendChild(text);

  div.appendChild(bubble);
  chatContainer.appendChild(div);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'flex justify-start';
  div.id = 'typing-indicator';

  const bubble = document.createElement('div');
  bubble.className = 'bg-gray-800 rounded-2xl rounded-bl-md px-5 py-4 flex items-center gap-1.5';

  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('span');
    dot.className = 'w-2 h-2 bg-gray-500 rounded-full typing-dot';
    dot.style.animationDelay = `${i * 0.15}s`;
    bubble.appendChild(dot);
  }

  div.appendChild(bubble);
  chatContainer.appendChild(div);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

function setInputState(disabled) {
  messageInput.disabled = disabled;
  sendBtn.disabled = disabled;
  if (disabled) {
    messageInput.classList.add('opacity-50');
  } else {
    messageInput.classList.remove('opacity-50');
    messageInput.focus();
  }
}

function appendStreamContent(firstChar) {
  const div = document.createElement('div');
  div.className = 'flex justify-start';

  const bubble = document.createElement('div');
  bubble.className = 'max-w-[80%] bg-gray-800 rounded-2xl rounded-bl-md px-4 py-3 text-sm leading-relaxed';
  bubble.id = 'stream-bubble';

  const name = document.createElement('div');
  name.className = 'text-xs text-purple-400 mb-1 font-medium';
  name.textContent = 'Illyra 1.0';
  bubble.appendChild(name);

  const text = document.createElement('div');
  text.className = 'message-content';
  text.textContent = firstChar;
  bubble.appendChild(text);

  div.appendChild(bubble);
  chatContainer.appendChild(div);
  chatContainer.scrollTop = chatContainer.scrollHeight;
  return text;
}

async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  messageInput.value = '';
  messageInput.style.height = 'auto';

  appendMessage('user', message);
  setInputState(true);
  showTyping();

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sessionId: SESSION_ID })
    });

    if (!response.ok) {
      const err = await response.json();
      hideTyping();
      appendMessage('assistant', `[Error] ${err.error || 'Something went wrong.'}`);
      setInputState(false);
      return;
    }

    hideTyping();

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';
    let streamEl = null;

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
            if (data.done) break;
            if (data.token) {
              if (!streamEl) {
                streamEl = appendStreamContent(data.token);
              } else {
                streamEl.textContent += data.token;
              }
              fullText += data.token;
              chatContainer.scrollTop = chatContainer.scrollHeight;
            }
          } catch (e) {}
        }
      }
    }
  } catch (err) {
    hideTyping();
    appendMessage('assistant', '[Error] Connection lost. Check if the server is running.');
  }

  setInputState(false);
}

sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

messageInput.addEventListener('input', () => {
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
});

function addWelcome() {
  appendMessage('assistant', 'Hello. I am Illyra 1.0, the core intelligence of Illyrian AI. I am precise, structured, and efficient. How may I assist you?');
}

addWelcome();
messageInput.focus();
