'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/lib/api';
import { sendChatMessage } from '@/lib/api';
import { voiceService } from '@/lib/voice';

let messageCounter = 0;

function generateId(): string {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello. I am Illyra 1.0, the core intelligence of Illyrian AI. I am precise, structured, and efficient. How may I assist you?',
      id: generateId(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [voiceState, setVoiceState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const sessionId = useRef('default');
  const isLoadingRef = useRef(false);
  const lastAssistantMessage = useRef('');

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoadingRef.current) return;

    isLoadingRef.current = true;
    setIsLoading(true);
    setVoiceState('thinking');

    const userMessage: ChatMessage = {
      role: 'user',
      content: text.trim(),
      id: generateId(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setStreamingText('');

    const assistantId = generateId();
    lastAssistantMessage.current = '';

    const onToken = (token: string) => {
      lastAssistantMessage.current += token;
      setStreamingText((prev) => prev + token);
    };

    const onDone = (fullText: string) => {
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: fullText,
        id: assistantId,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setStreamingText('');
      setIsLoading(false);
      isLoadingRef.current = false;
      setVoiceState('idle');

      const ttsEnabled = localStorage.getItem('ttsEnabled') !== 'false';
      if (ttsEnabled && fullText && !fullText.startsWith('[Error]')) {
        voiceService.speak(fullText);
      }
    };

    const onError = (error: string) => {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `[Error] ${error}`,
        id: assistantId,
      };
      setMessages((prev) => [...prev, errorMessage]);
      setStreamingText('');
      setIsLoading(false);
      isLoadingRef.current = false;
      setVoiceState('idle');
    };

    await sendChatMessage(text.trim(), sessionId.current, { onToken, onDone, onError });
  }, []);

  useEffect(() => {
    voiceService.setCallbacks({
      onResult: (text) => {
        if (text) {
          sendMessage(text);
        } else {
          setVoiceState('listening');
        }
      },
      onStateChange: (state) => {
        setVoiceState(state);
      },
      onError: () => {
        setVoiceState('idle');
      },
    });
  }, [sendMessage]);

  const clearMessages = useCallback(() => {
    setMessages([
      {
        role: 'assistant',
        content: 'Hello. I am Illyra 1.0, the core intelligence of Illyrian AI. I am precise, structured, and efficient. How may I assist you?',
        id: generateId(),
      },
    ]);
    setStreamingText('');
    setIsLoading(false);
    isLoadingRef.current = false;
    setVoiceState('idle');
  }, []);

  const toggleVoice = useCallback(() => {
    if (voiceService.isRecognitionActive()) {
      voiceService.stopListening();
      setVoiceState('idle');
    } else {
      voiceService.startListening();
    }
  }, []);

  return {
    messages,
    streamingText,
    isLoading,
    voiceState,
    sendMessage,
    clearMessages,
    toggleVoice,
  };
}
