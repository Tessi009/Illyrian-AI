const modelsConfig = require('../../config/models.json');

const engineMap = {
  'illyra-1.0': './illyra_engine',
  'illyra-1.0-custom': './engine'
};

function getEngine(modelId) {
  const enginePath = engineMap[modelId];
  if (!enginePath) {
    return null;
  }
  return require(enginePath);
}

function getActiveModels() {
  return modelsConfig.models.filter(m => m.status === 'active');
}

function getAllModels() {
  return modelsConfig.models;
}

function resolveModel(modelId) {
  const model = modelsConfig.models.find(m => m.id === modelId);
  if (!model) return null;
  if (model.status !== 'active') return null;
  const engine = getEngine(modelId);
  if (!engine) return null;
  return { model, engine };
}

module.exports = { getActiveModels, getAllModels, resolveModel };
