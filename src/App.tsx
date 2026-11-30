import React, { useEffect } from 'react';
import { TopToolbar } from './components/layout/TopToolbar';
import { SidebarRail } from './components/layout/SidebarRail';
import { DualMonitorStage } from './components/studio/DualMonitorStage';
import { ControlToolbar } from './components/studio/ControlToolbar';
import { FormattingBar } from './components/studio/FormattingBar';
import { SlideDeck } from './components/studio/SlideDeck';
import { OverlaysDock } from './components/studio/OverlaysDock';

import { SongManagerModal } from './components/modals/SongManagerModal';
import { BibleModuleModal } from './components/modals/BibleModuleModal';
import { SermonManagerModal } from './components/modals/SermonManagerModal';
import { AnnouncementModal } from './components/modals/AnnouncementModal';
import { MediaLibraryModal } from './components/modals/MediaLibraryModal';
import { ServicePlannerModal } from './components/modals/ServicePlannerModal';
import { SettingsModal } from './components/modals/SettingsModal';

import { usePresentationStore } from './store/usePresentationStore';

export const App: React.FC = () => {
  const { nextSlide, prevSlide, toggleBlackout, toggleClearText, toggleLogo, goLive } = usePresentationStore();

  // Keyboard Shortcuts (Reliable during live church services)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // NEVER intercept keyboard strokes if the user is typing in ANY input, textarea, or editable element
      const target = e.target as HTMLElement | null;
      const activeEl = document.activeElement as HTMLElement | null;

      const isInput = (el: HTMLElement | null) => {
        if (!el) return false;
        const tag = el.tagName?.toUpperCase();
        return (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          el.isContentEditable ||
          el.getAttribute('contenteditable') === 'true'
        );
      };

      if (isInput(target) || isInput(activeEl)) {
        return; // Allow full, normal typing in all text fields!
      }

      if (e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key.toLowerCase() === 'b') {
        toggleBlackout();
      } else if (e.key.toLowerCase() === 'c') {
        toggleClearText();
      } else if (e.key.toLowerCase() === 'l') {
        toggleLogo();
      } else if (e.key === 'Enter') {
        goLive();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, toggleBlackout, toggleClearText, toggleLogo, goLive]);

  return (
    <div className="w-screen h-screen bg-[#0d1017] text-white flex flex-col overflow-hidden font-sans">
      {/* 1. Global Studio Header Bar */}
      <TopToolbar />

      {/* 2. Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Icon Navigation Rail */}
        <SidebarRail />

        {/* Central Presentation Studio Canvas */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#0d1017]">
          {/* Dual Monitor Preview & Live Screens */}
          <DualMonitorStage />

          {/* Quick Playback Control Bar (Back, GO LIVE / STOP, Animation, Blank, Clear) */}
          <ControlToolbar />

          {/* In-Line Text & Background Formatting Bar (- 56 +, B, I, Align, Font, BG, Presets) */}
          <FormattingBar />

          {/* Slide Deck Navigator (SOLO, CHORUS, VERSE, UP NEXT) */}
          <SlideDeck />

          {/* Bottom Screen Overlays Dock (Speaker Name, Announcement, Quick Slide) */}
          <OverlaysDock />
        </main>
      </div>

      {/* Modular Drawers & Popups */}
      <SongManagerModal />
      <BibleModuleModal />
      <SermonManagerModal />
      <AnnouncementModal />
      <MediaLibraryModal />
      <ServicePlannerModal />
      <SettingsModal />
    </div>
  );
};

export default App;
