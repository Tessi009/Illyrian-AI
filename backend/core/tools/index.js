'use strict';

const filesystemTools = require('./filesystem');

const toolRegistry = {};

function register(tool) {
  toolRegistry[tool.name] = tool;
}

function registerAll(tools) {
  for (const tool of Object.values(tools)) {
    register(tool);
  }
}

registerAll(filesystemTools);

async function executeTool(name, params) {
  const tool = toolRegistry[name];
  if (!tool) {
    return { error: `Unknown tool: ${name}` };
  }
  try {
    return await tool.execute(params);
  } catch (e) {
    return { error: `Tool execution failed: ${e.message}` };
  }
}

function getToolDefinitions() {
  return Object.values(toolRegistry).map(t => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters
  }));
}

function getTool(name) {
  return toolRegistry[name] || null;
}

module.exports = { executeTool, getToolDefinitions, getTool, register, registerAll };
