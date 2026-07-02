const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  const { message, sessionId = 'default' } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message is required and must be a non-empty string.' });
  }

  if (message.length > 2000) {
    return res.status(400).json({ error: 'Message exceeds maximum length of 2000 characters.' });
  }

  const engine = req.app.locals.engine;
  if (!engine) {
    return res.status(500).json({ error: 'Engine not initialized.' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });

  try {
    let fullResponse = '';
    for await (const chunk of engine.streamResponse(message, sessionId)) {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({ token: chunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error('Chat error:', err);
    res.write(`data: ${JSON.stringify({ error: 'Internal processing error.' })}\n\n`);
    res.end();
  }
});

module.exports = router;
