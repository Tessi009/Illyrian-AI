'use strict';

const fs = require('fs');
const path = require('path');

const PERSONA_PATH = path.join(__dirname, '..', '..', 'config', 'persona.json');
const SYSTEM_PROMPT_PATH = path.join(__dirname, '..', '..', 'config', 'system_prompt.txt');

class PersonalityEngine {
  constructor() {
    this.persona = this._loadPersona();
    this.systemPrompt = this._loadSystemPrompt();
  }

  _loadPersona() {
    try {
      return JSON.parse(fs.readFileSync(PERSONA_PATH, 'utf-8'));
    } catch {
      return {
        name: 'Ilyra 1.0',
        core_identity: 'I am Ilyra 1.0, your personal AI assistant.',
        tone: { default: 'warm and precise' },
        rules: ['Be concise and helpful'],
        quirks: []
      };
    }
  }

  _loadSystemPrompt() {
    try {
      return fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf-8').trim();
    } catch {
      return '';
    }
  }

  buildSystemPrompt(context = {}) {
    const p = this.persona;
    const tone = context.tone || 'default';
    const toneDesc = p.tone[tone] || p.tone.default;

    let prompt = this.systemPrompt || `You are ${p.name}. ${p.core_identity}`;

    if (toneDesc) {
      prompt += `\n\nTone: ${toneDesc}.`;
    }

    if (context.userName) {
      prompt += `\n\nThe user's name is ${context.userName}. Address them by name naturally.`;
    }

    if (context.memoryContext) {
      prompt += `\n\nRelevant context from previous conversations:\n${context.memoryContext}`;
    }

    if (context.preferences) {
      const prefs = context.preferences;
      const items = [];
      if (prefs.tone) items.push(`Preferred tone: ${prefs.tone}`);
      if (prefs.expertise) items.push(`User expertise level: ${prefs.expertise}`);
      if (prefs.interests) items.push(`Areas of interest: ${prefs.interests}`);
      if (items.length > 0) {
        prompt += `\n\nUser preferences:\n${items.join('\n')}`;
      }
    }

    if (context.currentProject) {
      prompt += `\n\nCurrent project context: ${context.currentProject}`;
    }

    prompt += `\n\n${p.rules.map(r => `- ${r}`).join('\n')}`;

    return prompt.trim();
  }

  getPersona() {
    return this.persona;
  }
}

module.exports = PersonalityEngine;
