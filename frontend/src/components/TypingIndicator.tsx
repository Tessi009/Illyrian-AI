'use client';

export default function TypingIndicator() {
  return (
    <div className="flex justify-start animate-slideUp">
      <div className="message-ai px-5 py-4 flex items-center gap-1.5">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}
