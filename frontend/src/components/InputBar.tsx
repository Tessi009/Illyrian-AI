'use client';

import { useState, useRef, useCallback, useEffect, KeyboardEvent } from 'react';

interface InputBarProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onVoiceClick?: () => void;
  isListening?: boolean;
}

const MAX_INPUT_LENGTH = 2000;
const MAX_TEXTAREA_HEIGHT = 150;

export default function InputBar({ onSend, isLoading, onVoiceClick, isListening }: InputBarProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT) + 'px';
    }
  }, [input]);

  useEffect(() => {
    if (!isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isLoading]);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  }, [input, isLoading, onSend]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const voiceSupported = typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  return (
    <div className="border-t border-[var(--border)] px-4 py-4">
      <div
        className="mx-auto flex items-end gap-3 px-4 py-3 rounded-lg"
        style={{
          maxWidth: '720px',
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? 'Listening...' : 'Message Illyra 1.0...'}
          aria-label="Message input"
          rows={1}
          maxLength={MAX_INPUT_LENGTH}
          disabled={isLoading}
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] resize-none outline-none scrollbar-none leading-relaxed"
          style={{ maxHeight: `${MAX_TEXTAREA_HEIGHT}px` }}
        />

        <div className="flex items-center gap-2 shrink-0">
          {voiceSupported && (
            <button
              onClick={onVoiceClick}
              className={`w-9 h-9 rounded-sm flex items-center justify-center transition-all duration-200 ${
                isListening
                  ? 'bg-[var(--accent)] text-white shadow-[0_0_12px_var(--accent-glow)] animate-pulse'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--accent)] hover:bg-[var(--bg-tertiary)]'
              }`}
              aria-label={isListening ? 'Stop listening' : 'Voice input'}
              title={isListening ? 'Listening...' : 'Voice input'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                {isListening ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                )}
              </svg>
            </button>
          )}

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-9 h-9 rounded-sm flex items-center justify-center bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
            aria-label="Send message"
          >
            {isLoading ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <p className="text-[10px] text-[var(--text-tertiary)] text-center mt-3">
        Illyrian AI — Powered by Illyra 1.0
      </p>
    </div>
  );
}
