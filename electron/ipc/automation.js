const fs = require('fs');
const path = require('path');

const ALLOWED_BASE = path.resolve(path.join(__dirname, '..', '..'));

function isPathAllowed(target) {
  const resolved = path.resolve(target);
  return resolved.startsWith(ALLOWED_BASE);
}

module.exports = function (ipcMainInstance) {
  ipcMainInstance.handle('read-file', async (event, filePath) => {
    if (!isPathAllowed(filePath)) {
      return { error: 'Access denied: path outside project directory' };
    }
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return { content, size: content.length, path: filePath };
    } catch (e) {
      return { error: `Cannot read file: ${e.message}` };
    }
  });

  ipcMainInstance.handle('write-file', async (event, filePath, content) => {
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
  });

  ipcMainInstance.handle('list-directory', async (event, dirPath) => {
    if (!isPathAllowed(dirPath)) {
      return { error: 'Access denied: path outside project directory' };
    }
    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      const items = entries.map((e) => ({
        name: e.name,
        type: e.isDirectory() ? 'directory' : 'file',
        size: e.isFile() ? fs.statSync(path.join(dirPath, e.name)).size : null,
      }));
      return { items, path: dirPath };
    } catch (e) {
      return { error: `Cannot list directory: ${e.message}` };
    }
  });
};
