'use client';

import { useState, useEffect, useCallback } from 'react';
import { voiceService } from '@/lib/voice';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Settings {
  wakeWordEnabled: boolean;
  ttsEnabled: boolean;
  autoOrb: boolean;
  theme: string;
  voiceSpeed: number;
  voicePitch: number;
}

export default function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const [settings, setSettings] = useState<Settings>({
    wakeWordEnabled: true,
    ttsEnabled: true,
    autoOrb: true,
    theme: 'dark',
    voiceSpeed: 1.0,
    voicePitch: 1.0,
  });
  const [activeTab, setActiveTab] = useState<'general' | 'voice' | 'about'>('general');

  useEffect(() => {
    if (isOpen && window.electronAPI) {
      window.electronAPI.getSettings().then((s: any) => {
        if (s) setSettings((prev) => ({ ...prev, ...s }));
      });
    }
  }, [isOpen]);

  const updateSetting = useCallback(async (key: keyof Settings, value: boolean | number | string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (window.electronAPI) {
      await window.electronAPI.setSetting(key, value);
    }

    if (key === 'wakeWordEnabled') {
      voiceService.setWakeWordEnabled(value as boolean);
    }
  }, []);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
        <div
          className="w-full max-w-lg rounded-xl overflow-hidden animate-scaleIn"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <div className="flex items-center justify-between px-5 h-12 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Settings</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-sm flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex border-b border-[var(--border)]">
            {(['general', 'voice', 'about'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 text-xs font-medium transition-all duration-200 capitalize ${
                  activeTab === tab
                    ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-5 max-h-80 overflow-y-auto scrollbar-thin">
            {activeTab === 'general' && (
              <div className="space-y-5">
                <SettingToggle
                  label="Show Floating Orb"
                  description="Display floating AI orb overlay on desktop"
                  checked={settings.autoOrb}
                  onChange={(v) => updateSetting('autoOrb', v)}
                />
                <SettingSelect
                  label="Theme"
                  description="Application color theme"
                  value={settings.theme}
                  options={[
                    { value: 'dark', label: 'Dark' },
                    { value: 'light', label: 'Light' },
                  ]}
                  onChange={(v) => updateSetting('theme', v)}
                />
              </div>
            )}

            {activeTab === 'voice' && (
              <div className="space-y-5">
                <SettingToggle
                  label="Wake Word Detection"
                  description='Listen for "Hello Illyrian" to activate'
                  checked={settings.wakeWordEnabled}
                  onChange={(v) => updateSetting('wakeWordEnabled', v)}
                />
                <SettingToggle
                  label="Text-to-Speech"
                  description="AI speaks responses aloud"
                  checked={settings.ttsEnabled}
                  onChange={(v) => updateSetting('ttsEnabled', v)}
                />
                <SettingSlider
                  label="Voice Speed"
                  value={settings.voiceSpeed}
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  onChange={(v) => updateSetting('voiceSpeed', v)}
                />
                <SettingSlider
                  label="Voice Pitch"
                  value={settings.voicePitch}
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  onChange={(v) => updateSetting('voicePitch', v)}
                />
              </div>
            )}

            {activeTab === 'about' && (
              <div className="text-center py-4 space-y-4">
                <img src="/logo.png" alt="Illyrian AI" className="w-16 h-16 rounded-xl mx-auto" />
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">Illyrian AI</h3>
                  <p className="text-xs text-[var(--text-tertiary)]">Illyra 1.0</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-1">Version 2.0.0</p>
                </div>
                <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto leading-relaxed">
                  Local AI assistant powered by a custom transformer engine and Ollama.
                  Fully private, no cloud dependencies.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function SettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-all duration-300 shrink-0 ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--bg-tertiary)]'
        }`}
        role="switch"
        aria-checked={checked}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-sm ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  );
}

function SettingSelect({
  label,
  description,
  value,
  options,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{description}</p>
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-1.5 rounded-sm text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border)] outline-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SettingSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        <span className="text-xs text-[var(--text-tertiary)]">{value.toFixed(1)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[var(--bg-tertiary)] accent-[var(--accent)]"
      />
    </div>
  );
}
