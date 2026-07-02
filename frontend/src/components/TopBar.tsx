'use client';

interface TopBarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onMenuClick: () => void;
  isLoading: boolean;
  streamingText: string;
}

export default function TopBar({ isDark, onToggleTheme, onMenuClick, isLoading, streamingText }: TopBarProps) {
  const statusText = isLoading ? (streamingText ? 'streaming' : 'thinking') : 'online';
  const statusColor = isLoading ? 'bg-[var(--warning)]' : 'bg-[var(--success)]';

  return (
    <header
      className="flex items-center justify-between h-14 px-4 border-b border-[var(--border)] z-30"
      style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="w-9 h-9 rounded-sm flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-all duration-200"
          aria-label="Toggle sidebar"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Illyrian AI" className="w-7 h-7 rounded-md object-cover" />
          <div>
            <h1 className="text-sm font-semibold text-[var(--text-primary)]">Illyrian AI</h1>
            <p className="text-xs text-[var(--text-tertiary)]">Illyra 1.0</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-2 px-2.5 py-1 rounded-sm bg-[var(--bg-tertiary)]"
          role="status"
          aria-live="polite"
          aria-label={`Status: ${statusText}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${statusColor} ${isLoading ? 'animate-pulse' : ''}`} />
          <span className="text-xs text-[var(--text-secondary)]">{statusText}</span>
        </div>

        <button
          onClick={onToggleTheme}
          className="w-9 h-9 rounded-sm flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-all duration-200"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
