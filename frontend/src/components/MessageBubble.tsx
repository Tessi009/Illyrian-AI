'use client';

import { useMemo, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import type { Components } from 'react-markdown';

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === 'user';

  const handleCopy = useCallback((code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
  }, []);

  const markdownComponents: Components = useMemo(() => ({
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const codeString = String(children).replace(/\n$/, '');
      const isInline = !match && !className;

      if (!isInline) {
        return (
          <div className="my-3 rounded-md overflow-hidden border border-[var(--border)]">
            <div className="flex items-center justify-between px-4 py-1.5 bg-[var(--bg-tertiary)] border-b border-[var(--border)]">
              <span className="text-xs text-[var(--text-tertiary)]">{match?.[1] || 'code'}</span>
              <button
                onClick={() => handleCopy(codeString)}
                className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors duration-200"
              >
                Copy
              </button>
            </div>
            <SyntaxHighlighter
              style={oneDark}
              language={match?.[1] || 'text'}
              PreTag="div"
              customStyle={{ margin: 0, borderRadius: 0, fontSize: '13px' }}
            >
              {codeString}
            </SyntaxHighlighter>
          </div>
        );
      }

      return (
        <code
          className="px-1.5 py-0.5 rounded-sm text-sm font-mono bg-[var(--bg-tertiary)] text-[var(--accent)]"
          {...props}
        >
          {children}
        </code>
      );
    },
    p({ children }) {
      return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
    },
    ul({ children }) {
      return <ul className="mb-2 pl-5 list-disc space-y-1">{children}</ul>;
    },
    ol({ children }) {
      return <ol className="mb-2 pl-5 list-decimal space-y-1">{children}</ol>;
    },
    h1({ children }) {
      return <h1 className="text-lg font-semibold mb-2 mt-4 text-[var(--text-primary)]">{children}</h1>;
    },
    h2({ children }) {
      return <h2 className="text-base font-semibold mb-2 mt-3 text-[var(--text-primary)]">{children}</h2>;
    },
    h3({ children }) {
      return <h3 className="text-sm font-semibold mb-1 mt-3 text-[var(--text-primary)]">{children}</h3>;
    },
    blockquote({ children }) {
      return (
        <blockquote className="border-l-2 border-[var(--accent)] pl-4 my-2 text-[var(--text-secondary)] italic">
          {children}
        </blockquote>
      );
    },
    a({ children, href }) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">
          {children}
        </a>
      );
    },
    table({ children }) {
      return (
        <div className="my-3 overflow-x-auto">
          <table className="w-full text-sm border-collapse">{children}</table>
        </div>
      );
    },
    th({ children }) {
      return <th className="border border-[var(--border)] px-3 py-2 text-left font-medium bg-[var(--bg-tertiary)]">{children}</th>;
    },
    td({ children }) {
      return <td className="border border-[var(--border)] px-3 py-2">{children}</td>;
    },
  }), [handleCopy]);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slideUp`}>
      <div
        className={`max-w-[75%] ${
          isUser
            ? 'message-user'
            : 'message-ai'
        } px-4 py-3 text-sm leading-relaxed`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-1.5">
            <img src="/logo.png" alt="Illyra 1.0" className="w-5 h-5 rounded-sm object-cover" />
            <span className="text-xs font-medium text-[var(--accent)]">Illyra 1.0</span>
          </div>
        )}

        {isUser ? (
          <div className="text-white whitespace-pre-wrap break-words">{content}</div>
        ) : (
          <div className="prose prose-sm max-w-none text-[var(--text-primary)] [&_*]:text-[var(--text-primary)]">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={markdownComponents}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
