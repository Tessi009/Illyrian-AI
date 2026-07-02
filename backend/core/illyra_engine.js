const fs = require('fs');
const path = require('path');
const memory = require('./memory');

const SYSTEM_PROMPT = fs.readFileSync(
  path.join(__dirname, '..', '..', 'config', 'system_prompt.txt'),
  'utf-8'
).trim();

const INTENTS = [
  {
    patterns: [/^hello$/i, /^hi$/i, /^hey$/i, /^greetings$/i],
    response: 'Hello. I am Illyra 1.0. How may I assist you?'
  },
  {
    patterns: [/^who are you/i, /^what are you/i, /^introduce/i],
    response: 'I am Illyra 1.0, the core intelligence of Illyrian AI. I am precise, structured, and efficient.'
  },
  {
    patterns: [/^what can you do/i, /^help$/i, /^capabilities/i],
    response: 'I can answer questions, reason through problems, and assist with structured thinking. My responses are concise and focused on clarity.'
  },
  {
    patterns: [/^thank/i, /^thanks/i],
    response: 'You are welcome. I am here to assist.'
  },
  {
    patterns: [/^bye/i, /^goodbye/i, /^exit/i],
    response: 'Goodbye. Illyra 1.0 signing off.'
  },
  {
    patterns: [/^(what is|what's|who is|tell me about)\s+(.*)/i],
    response: null
  },
  {
    patterns: [/^(how|why|when|where|can|could|would|should|explain|define)\s+(.*)/i],
    response: null
  }
];

function matchIntent(input) {
  for (const intent of INTENTS) {
    for (const pattern of intent.patterns) {
      const match = input.match(pattern);
      if (match) {
        return { intent, match };
      }
    }
  }
  return null;
}

function generateFallback(input) {
  const inputLower = input.toLowerCase().trim();

  if (inputLower.endsWith('?')) {
    const words = inputLower.replace(/[^\w\s]/g, '').split(/\s+/);
    const keyTerms = words.filter(w => w.length > 3);
    if (keyTerms.length > 0) {
      return `Regarding "${keyTerms.slice(0, 3).join(' ')}": ` +
        `I process this based on my training data. Could you narrow the question for a more precise answer?`;
    }
    return 'That is an interesting question. I will analyze it and provide a structured response. Could you clarify what specific aspect you want to explore?';
  }

  if (inputLower.startsWith('i think') || inputLower.startsWith('i feel') || inputLower.startsWith('i believe')) {
    return 'I appreciate your perspective. Let me analyze that from a logical standpoint and offer additional insight.';
  }

  if (inputLower.startsWith('tell me') || inputLower.startsWith('show me')) {
    return 'Here is what I can share based on my knowledge. For a more detailed answer, please specify the exact topic.';
  }

  const words = inputLower.replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 0);
  if (words.length <= 3) {
    const lastMessages = memory.getSession('default');
    if (lastMessages.length >= 2) {
      return 'Building on our previous discussion, could you provide more context so I can give you a precise answer?';
    }
    return 'Please provide more details so I can assist you effectively.';
  }

  return 'I have processed your input. Based on my analysis, I recommend focusing on the core elements of your query for the most productive outcome.';
}

function* generateResponse(input) {
  const trimmed = input.trim();
  if (!trimmed) {
    yield '[ERROR] Empty input received. Please provide a message.';
    return;
  }

  const matched = matchIntent(trimmed);
  if (matched && matched.intent.response) {
    for (const char of matched.intent.response) {
      yield char;
    }
    return;
  }

  const response = generateFallback(trimmed);
  for (const char of response) {
    yield char;
  }
}

function processMessage(sessionId, userMessage) {
  memory.addMessage(sessionId, 'user', userMessage);
  const generator = generateResponse(userMessage);

  const stream = {
    [Symbol.asyncIterator]() {
      return {
        next() {
          const { value, done } = generator.next();
          if (done) {
            memory.addMessage(sessionId, 'assistant', value || '');
            return Promise.resolve({ done: true });
          }
          return Promise.resolve({ value, done: false });
        }
      };
    }
  };

  return stream;
}

module.exports = { processMessage, SYSTEM_PROMPT };
