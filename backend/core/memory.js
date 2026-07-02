'use strict';

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json');
const MAX_MESSAGES = 50;

class MemoryStore {
  constructor() {
    this._data = null;
    this._dirty = false;
    this._saveTimer = null;
    this._init();
  }

  _init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(MEMORY_FILE)) {
        const raw = fs.readFileSync(MEMORY_FILE, 'utf-8');
        this._data = JSON.parse(raw);
      } else {
        this._data = this._defaultData();
        this._flush();
      }
    } catch {
      this._data = this._defaultData();
    }
  }

  _defaultData() {
    return {
      sessions: {},
      preferences: {},
      summaries: {},
      projects: {}
    };
  }

  _scheduleSave() {
    this._dirty = true;
    if (this._saveTimer) return;
    this._saveTimer = setTimeout(() => this._flush(), 500);
  }

  _flush() {
    if (!this._dirty) return;
    try {
      fs.writeFileSync(MEMORY_FILE + '.tmp', JSON.stringify(this._data, null, 2), 'utf-8');
      fs.renameSync(MEMORY_FILE + '.tmp', MEMORY_FILE);
      this._dirty = false;
    } catch (e) {
      console.error('Memory save error:', e.message);
    }
    this._saveTimer = null;
  }

  _ensureSession(sessionId) {
    if (!this._data.sessions[sessionId]) {
      this._data.sessions[sessionId] = [];
    }
    return this._data.sessions[sessionId];
  }

  addMessage(sessionId, role, content) {
    const messages = this._ensureSession(sessionId);
    messages.push({ role, content, timestamp: Date.now() });
    if (messages.length > MAX_MESSAGES) {
      const excess = messages.length - MAX_MESSAGES;
      messages.splice(0, excess);
    }
    this._scheduleSave();
  }

  getHistory(sessionId, limit = MAX_MESSAGES) {
    const messages = this._ensureSession(sessionId);
    return messages.slice(-limit);
  }

  clearSession(sessionId) {
    delete this._data.sessions[sessionId];
    this._scheduleSave();
  }

  getAllSessions() {
    return Object.keys(this._data.sessions);
  }

  setPreference(userId, key, value) {
    if (!this._data.preferences[userId]) {
      this._data.preferences[userId] = {};
    }
    this._data.preferences[userId][key] = value;
    this._scheduleSave();
  }

  getPreferences(userId) {
    return this._data.preferences[userId] || {};
  }

  setSummary(sessionId, summary) {
    this._data.summaries[sessionId] = {
      text: summary,
      updated: Date.now()
    };
    this._scheduleSave();
  }

  getSummary(sessionId) {
    return this._data.summaries[sessionId]?.text || null;
  }

  setProjectContext(projectId, context) {
    this._data.projects[projectId] = {
      ...context,
      updated: Date.now()
    };
    this._scheduleSave();
  }

  getProjectContext(projectId) {
    return this._data.projects[projectId] || null;
  }

  getAllProjectContexts() {
    return this._data.projects;
  }

  destroy() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    this._flush();
    this._data = null;
  }
}

const instance = new MemoryStore();

module.exports = instance;
