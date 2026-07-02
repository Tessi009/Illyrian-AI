'use strict';

const fs = require('fs');
const path = require('path');

const ALLOWED_BASE = path.resolve(path.join(__dirname, '..', '..', '..'));

function isPathAllowed(target) {
  const resolved = path.resolve(target);
  return resolved.startsWith(ALLOWED_BASE);
}

const tools = {
  read_file: {
    name: 'read_file',
    description: 'Read the contents of a file',
    parameters: {
      filePath: { type: 'string', description: 'Absolute path to the file to read' }
    },
    async execute({ filePath }) {
      if (!isPathAllowed(filePath)) {
        return { error: 'Access denied: path outside project directory' };
      }
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        return { content, size: content.length, path: filePath };
      } catch (e) {
        return { error: `Cannot read file: ${e.message}` };
      }
    }
  },

  write_file: {
    name: 'write_file',
    description: 'Write content to a file (creates or overwrites)',
    parameters: {
      filePath: { type: 'string', description: 'Absolute path to the file' },
      content: { type: 'string', description: 'Content to write' }
    },
    async execute({ filePath, content }) {
      if (!isPathAllowed(filePath)) {
        return { error: 'Access denied: path outside project directory' };
      }
      try {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, content, 'utf-8');
        return { success: true, path: filePath, size: content.length };
      } catch (e) {
        return { error: `Cannot write file: ${e.message}` };
      }
    }
  },

  list_directory: {
    name: 'list_directory',
    description: 'List files and directories at a path',
    parameters: {
      dirPath: { type: 'string', description: 'Absolute path to the directory' }
    },
    async execute({ dirPath }) {
      if (!isPathAllowed(dirPath)) {
        return { error: 'Access denied: path outside project directory' };
      }
      try {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        const items = entries.map(e => ({
          name: e.name,
          type: e.isDirectory() ? 'directory' : 'file',
          size: e.isFile() ? fs.statSync(path.join(dirPath, e.name)).size : null
        }));
        return { items, path: dirPath };
      } catch (e) {
        return { error: `Cannot list directory: ${e.message}` };
      }
    }
  },

  search_files: {
    name: 'search_files',
    description: 'Search for files matching a pattern in the project',
    parameters: {
      pattern: { type: 'string', description: 'Glob or substring pattern to match' },
      rootDir: { type: 'string', description: 'Root directory to search (defaults to project root)' }
    },
    async execute({ pattern, rootDir }) {
      const searchRoot = rootDir || ALLOWED_BASE;
      if (!isPathAllowed(searchRoot)) {
        return { error: 'Access denied: path outside project directory' };
      }
      try {
        const results = [];
        function walk(dir) {
          let entries;
          try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
          for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            const rel = path.relative(ALLOWED_BASE, fullPath);
            if (entry.name.includes(pattern) || rel.includes(pattern)) {
              results.push({
                name: entry.name,
                type: entry.isDirectory() ? 'directory' : 'file',
                path: fullPath,
                relative: rel
              });
            }
            if (entry.isDirectory()) {
              walk(fullPath);
            }
          }
        }
        walk(searchRoot);
        return { results, count: results.length };
      } catch (e) {
        return { error: `Search failed: ${e.message}` };
      }
    }
  }
};

module.exports = tools;
