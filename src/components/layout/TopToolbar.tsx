import React, { useState, useEffect } from 'react';
import { RefreshCw, Monitor, Sun, Moon, Clock, Radio, Sparkles } from 'lucide-react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';

export const TopToolbar: React.FC = () => {
  const { liveItem, liveIndex } = usePresentationStore();
  const [time, setTime] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [displayLabel, setDisplayLabel] = useState<string>('\\\\.\\DISPLAY1 (External) • Active');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-12 bg-[#121620] border-b border-[#212738] px-4 flex items-center justify-between select-none">
      {/* Left: App Logo & Live Title */}
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center font-black text-white text-xs shadow-md">
          M
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold tracking-wider uppercase border border-red-500/30 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            LIVE
          </span>
          <span className="text-sm font-semibold text-white truncate max-w-[280px]">
            {liveItem ? `${liveItem.title} ${liveIndex >= 0 ? `${liveIndex + 1}/${liveItem.slides.length}` : ''}` : 'No Active Presentation'}
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 text-xs text-gray-300">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1a2030] hover:bg-[#252d44] border border-[#262f47] transition"
          title="Refresh Studio State"
        >
          <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
          <span>Refresh</span>
        </button>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#1a2030] border border-[#262f47] text-gray-200">
          <Monitor className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-mono">{displayLabel}</span>
        </div>

        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-1.5 rounded bg-[#1a2030] hover:bg-[#252d44] border border-[#262f47] transition text-gray-400 hover:text-white"
          title="Toggle UI Theme"
        >
          {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-1.5 pl-2 font-mono text-gray-300 font-medium">
          <Clock className="w-3.5 h-3.5 text-gray-400" />
          <span>{time}</span>
        </div>
      </div>
    </header>
  );
};
