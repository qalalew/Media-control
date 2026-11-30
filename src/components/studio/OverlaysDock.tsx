import React, { useState } from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { UserCheck, MessageSquare, Type, X, Send } from 'lucide-react';

export const OverlaysDock: React.FC = () => {
  const { overlay, setOverlay } = usePresentationStore();
  const [activeDialog, setActiveDialog] = useState<'speaker' | 'announcement' | 'quick' | null>(null);

  const [speakerName, setSpeakerName] = useState('Pastor Samuel');
  const [speakerTitle, setSpeakerTitle] = useState('Senior Pastor | Agape Church');

  const [announcementText, setAnnouncementText] = useState('Join us for Midweek Communion on Wednesday at 6:30 PM');
  const [quickText, setQuickText] = useState('');

  const triggerSpeakerOverlay = () => {
    setOverlay({
      type: 'speaker',
      title: speakerName,
      subtitle: speakerTitle,
      visible: true
    });
    setActiveDialog(null);
  };

  const triggerAnnouncementOverlay = () => {
    setOverlay({
      type: 'announcement',
      title: 'ANNOUNCEMENT',
      subtitle: announcementText,
      visible: true
    });
    setActiveDialog(null);
  };

  const triggerQuickSlide = () => {
    if (!quickText.trim()) return;
    setOverlay({
      type: 'quick',
      title: quickText,
      visible: true
    });
    setActiveDialog(null);
  };

  return (
    <div className="border-t border-[#212738] bg-[#0c0e15] px-4 py-2.5 flex items-center gap-4 select-none">
      <div className="text-[10px] uppercase font-bold tracking-wider text-gray-500 w-24 leading-tight">
        SCREEN OVERLAYS
      </div>

      <div className="flex-1 grid grid-cols-3 gap-3">
        {/* 1. Speaker Name Card */}
        <div
          onClick={() => setActiveDialog('speaker')}
          className={`px-3 py-2 rounded-lg border transition cursor-pointer flex items-center gap-3 ${
            overlay?.type === 'speaker' && overlay.visible
              ? 'bg-[#1e1430] border-purple-500 shadow-md shadow-purple-500/20'
              : 'bg-[#151924] hover:bg-[#1b2130] border-[#252c3d]'
          }`}
        >
          <div className="w-8 h-8 rounded-md bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-white truncate">Speaker Name</div>
            <div className="text-[10px] text-gray-400 truncate">Title card on screen</div>
          </div>
        </div>

        {/* 2. Announcement Banner Card */}
        <div
          onClick={() => setActiveDialog('announcement')}
          className={`px-3 py-2 rounded-lg border transition cursor-pointer flex items-center gap-3 ${
            overlay?.type === 'announcement' && overlay.visible
              ? 'bg-[#0f2824] border-emerald-500 shadow-md shadow-emerald-500/20'
              : 'bg-[#151924] hover:bg-[#1b2130] border-[#252c3d]'
          }`}
        >
          <div className="w-8 h-8 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-white truncate">Announcement</div>
            <div className="text-[10px] text-gray-400 truncate">Banner alert on screen</div>
          </div>
        </div>

        {/* 3. Quick Slide Card */}
        <div
          onClick={() => setActiveDialog('quick')}
          className={`px-3 py-2 rounded-lg border transition cursor-pointer flex items-center gap-3 ${
            overlay?.type === 'quick' && overlay.visible
              ? 'bg-[#291b12] border-amber-500 shadow-md shadow-amber-500/20'
              : 'bg-[#151924] hover:bg-[#1b2130] border-[#252c3d]'
          }`}
        >
          <div className="w-8 h-8 rounded-md bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Type className="w-4 h-4" />
          </div>
          <div className="overflow-hidden">
            <div className="text-xs font-bold text-white truncate">Quick Slide</div>
            <div className="text-[10px] text-gray-400 truncate">Type and display instantly</div>
          </div>
        </div>
      </div>

      {/* Dismiss overlay button if active */}
      {overlay && overlay.visible && (
        <button
          onClick={() => setOverlay(null)}
          className="px-3 py-1.5 rounded-md bg-red-600/30 hover:bg-red-600 border border-red-500/50 text-red-200 text-xs font-bold transition flex items-center gap-1"
        >
          <X className="w-3.5 h-3.5" />
          <span>Hide Overlay</span>
        </button>
      )}

      {/* Quick Modal Popups */}
      {activeDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161a26] border border-[#2b334a] rounded-xl p-5 w-full max-w-md shadow-2xl animate-fade-in text-white select-text">
            <div className="flex items-center justify-between pb-3 border-b border-[#262e42] mb-4">
              <h3 className="font-bold text-sm">
                {activeDialog === 'speaker' && 'Speaker Title Card Overlay'}
                {activeDialog === 'announcement' && 'Announcement Banner Overlay'}
                {activeDialog === 'quick' && 'Instant Quick Slide'}
              </h3>
              <button onClick={() => setActiveDialog(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeDialog === 'speaker' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Speaker Name:</label>
                  <input
                    type="text"
                    value={speakerName}
                    onChange={(e) => setSpeakerName(e.target.value)}
                    className="w-full bg-[#11141e] border border-[#2b334a] rounded-md px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Title / Ministry:</label>
                  <input
                    type="text"
                    value={speakerTitle}
                    onChange={(e) => setSpeakerTitle(e.target.value)}
                    className="w-full bg-[#11141e] border border-[#2b334a] rounded-md px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="flex justify-end gap-2 mt-2">
                  <button onClick={() => setActiveDialog(null)} className="px-3 py-1.5 rounded bg-gray-700 text-xs">
                    Cancel
                  </button>
                  <button onClick={triggerSpeakerOverlay} className="px-4 py-1.5 rounded bg-purple-600 hover:bg-purple-700 text-xs font-bold flex items-center gap-1">
                    <Send className="w-3.5 h-3.5" />
                    Display On Screen
                  </button>
                </div>
              </div>
            )}

            {activeDialog === 'announcement' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Announcement Message:</label>
                  <textarea
                    rows={3}
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    className="w-full bg-[#11141e] border border-[#2b334a] rounded-md px-3 py-2 text-sm text-white"
                  />
                </div>
                <div className="flex justify-end gap-2 mt-2">
                  <button onClick={() => setActiveDialog(null)} className="px-3 py-1.5 rounded bg-gray-700 text-xs">
                    Cancel
                  </button>
                  <button onClick={triggerAnnouncementOverlay} className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-xs font-bold flex items-center gap-1">
                    <Send className="w-3.5 h-3.5" />
                    Display Banner
                  </button>
                </div>
              </div>
            )}

            {activeDialog === 'quick' && (
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Instant Slide Text:</label>
                  <textarea
                    rows={4}
                    placeholder="Type scripture, notice, or spontaneous lyrics..."
                    value={quickText}
                    onChange={(e) => setQuickText(e.target.value)}
                    className="w-full bg-[#11141e] border border-[#2b334a] rounded-md px-3 py-2 text-sm text-white font-sans"
                  />
                </div>
                <div className="flex justify-end gap-2 mt-2">
                  <button onClick={() => setActiveDialog(null)} className="px-3 py-1.5 rounded bg-gray-700 text-xs">
                    Cancel
                  </button>
                  <button onClick={triggerQuickSlide} className="px-4 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-xs font-bold flex items-center gap-1">
                    <Send className="w-3.5 h-3.5" />
                    Project Immediately
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
