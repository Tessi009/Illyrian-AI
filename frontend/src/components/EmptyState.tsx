'use client';

const suggestions = [
  'Explain quantum computing',
  'Write a Python script',
  'Debug my code',
  'Analyze this data',
];

interface EmptyStateProps {
  onSend?: (message: string) => void;
}

export default function EmptyState({ onSend }: EmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center animate-fadeIn">
      <div className="text-center max-w-md px-6">
        <div className="w-16 h-16 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center mx-auto mb-6" aria-hidden="true">
          <svg className="w-8 h-8 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Welcome to Illyrian AI</h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          I am Illyra 1.0, your local AI assistant. I can help you with code, writing, analysis, and more. Start a conversation below.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => onSend?.(s)}
              className="px-4 py-3 rounded-sm text-sm text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-tertiary)] hover:bg-[var(--accent)]/10 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all duration-200"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
