'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useChat } from '@/hooks/useChat';
import { voiceService } from '@/lib/voice';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import ChatArea from '@/components/ChatArea';
import InputBar from '@/components/InputBar';
import SettingsPanel from '@/components/SettingsPanel';
import FloatingOrb from '@/components/FloatingOrb';

const chatHistory = [
  'Welcome to Illyrian AI',
  'Neural architecture overview',
  'Model capabilities',
];

export default function Home() {
  const { isDark, toggle, mounted } = useTheme();
  const { messages, streamingText, isLoading, voiceState, sendMessage, clearMessages, toggleVoice } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showOrb, setShowOrb] = useState(true);

  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getAutoOrb().then((enabled: boolean) => {
        setShowOrb(enabled);
      });
    }
  }, []);

  useEffect(() => {
    const handleSpeak = (text: string) => {
      voiceService.speak(text);
    };
    const handleStopSpeech = () => {
      voiceService.stopSpeaking();
    };

    if (window.electronAPI?.onSpeak) {
      const cleanupSpeak = window.electronAPI.onSpeak(handleSpeak);
      const cleanupStop = window.electronAPI.onStopSpeech(handleStopSpeech);
      return () => {
        cleanupSpeak();
        cleanupStop();
      };
    }
  }, []);

  useEffect(() => {
    if (voiceState === 'listening') {
      const orbFrame = document.querySelector('iframe[src*="orb"]') as HTMLIFrameElement;
      if (orbFrame?.contentWindow) {
        voiceService.setOrbWindow(orbFrame.contentWindow);
      }
    }
  }, [voiceState]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[var(--bg-primary)]">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={toggleSidebar}
        onNewChat={clearMessages}
        chatHistory={chatHistory}
        onSettingsClick={() => setSettingsOpen(true)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          isDark={isDark}
          onToggleTheme={toggle}
          onMenuClick={toggleSidebar}
          isLoading={isLoading}
          streamingText={streamingText}
        />

        <ChatArea
          messages={messages}
          streamingText={streamingText}
          isLoading={isLoading}
          onSend={sendMessage}
        />

        <InputBar
          onSend={sendMessage}
          isLoading={isLoading}
          onVoiceClick={toggleVoice}
          isListening={voiceState === 'listening'}
        />
      </div>

      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {showOrb && (
        <FloatingOrb
          state={voiceState}
          onToggle={toggleVoice}
        />
      )}
    </div>
  );
}
