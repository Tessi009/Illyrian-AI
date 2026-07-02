'use client';

import { useEffect, useRef, useCallback } from 'react';
import type { ChatMessage } from '@/lib/api';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import EmptyState from './EmptyState';

interface ChatAreaProps {
  messages: ChatMessage[];
  streamingText: string;
  isLoading: boolean;
  onSend?: (message: string) => void;
}

export default function ChatArea({ messages, streamingText, isLoading, onSend }: ChatAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);

  const hasRealMessages = messages.length > 1 || (
    messages.length === 1 && messages[0].role === 'user'
  );
  const isEmpty = messages.length === 1 && messages[0].role === 'assistant';

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const threshold = 100;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  }, []);

  useEffect(() => {
    if (isNearBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingText]);

  if (isEmpty && !hasRealMessages) {
    return <EmptyState onSend={onSend} />;
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6"
    >
      <div className="max-w-3xl mx-auto space-y-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
          />
        ))}

        {isLoading && streamingText && (
          <MessageBubble
            role="assistant"
            content={streamingText}
          />
        )}

        {isLoading && !streamingText && (
          <TypingIndicator />
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
