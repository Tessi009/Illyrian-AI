'use client';

import { useEffect, useState } from 'react';

interface FloatingOrbProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
  onToggle: () => void;
}

export default function FloatingOrb({ state, onToggle }: FloatingOrbProps) {
  const [visible, setVisible] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState({ x: window.innerWidth - 100, y: window.innerHeight - 100 });

  useEffect(() => {
    const handleStorage = () => {
      const autoOrb = localStorage.getItem('autoOrb') !== 'false';
      setVisible(autoOrb);
    };
    handleStorage();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    setPos({ x: window.innerWidth - 100, y: window.innerHeight - 100 });
  }, []);

  if (!visible) return null;

  const orbScale = state === 'listening' ? 'scale-110' : state === 'thinking' ? 'scale-105' : 'scale-100';
  const glowIntensity = state === 'listening' ? 'shadow-[0_0_30px_rgba(139,92,246,0.6),0_0_60px_rgba(139,92,246,0.3)]' :
    state === 'thinking' ? 'shadow-[0_0_40px_rgba(139,92,246,0.5),0_0_80px_rgba(139,92,246,0.2)]' :
    'shadow-[0_0_20px_rgba(139,92,246,0.3),0_0_40px_rgba(139,92,246,0.1)]';

  const listeningAnim = state === 'listening' ? 'animate-pulse' : '';
  const thinkingAnim = state === 'thinking' ? 'animate-[pulse_0.8s_ease-in-out_infinite]' : '';

  return (
    <div
      className={`fixed z-50 cursor-pointer transition-transform duration-200 select-none ${dragging ? 'scale-110' : 'hover:scale-105'}`}
      style={{ left: pos.x, top: pos.y }}
      onClick={onToggle}
      onMouseDown={() => setDragging(true)}
      onMouseUp={() => setDragging(false)}
      onMouseLeave={() => setDragging(false)}
      role="button"
      aria-label={`AI orb - ${state}`}
    >
      <div className={`relative w-14 h-14 ${orbScale} transition-all duration-300`}>
        <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-purple-400 via-purple-600 to-purple-800 ${glowIntensity} ${listeningAnim} ${thinkingAnim}`}>
          <div className="absolute inset-2 rounded-full bg-gradient-to-br from-purple-300/30 to-transparent" />
          <div className="absolute top-2 left-3 w-4 h-2 bg-white/30 rounded-full transform -rotate-20 blur-[1px]" />
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-primary)] transition-colors duration-300 ${
          state === 'listening' ? 'bg-yellow-500 animate-pulse' :
          state === 'thinking' ? 'bg-purple-500 animate-pulse' :
          state === 'speaking' ? 'bg-green-500' : 'bg-green-500'
        }`} />
      </div>
    </div>
  );
}
