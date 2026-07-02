const express = require('express');
const router = express.Router();
const routerCore = require('../core/router');

router.get('/', (req, res) => {
  const activeModels = routerCore.getActiveModels();
  res.json({
    status: 'ok',
    version: '1.0.0',
    engine: 'illyra_engine',
    activeModel: activeModels[0]?.name || 'none',
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

module.exports = router;
