const express = require('express');
const router = express.Router();
const routerCore = require('../core/router');

router.get('/', (req, res) => {
  res.json({
    models: routerCore.getAllModels()
  });
});

module.exports = router;
