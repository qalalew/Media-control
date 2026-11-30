import React, { useState } from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';
import { MoreVertical, Plus, CheckCircle, Clock } from 'lucide-react';
import { Slide } from '../../types';

export const SlideDeck: React.FC = () => {
  const {
    previewItem,
    previewIndex,
    setPreview,
    liveItem,
    liveIndex,
    goLive,
    history
  } = usePresentationStore();

  const { playlist, activeItemId } = useContentStore();

  const [activeTab, setActiveTab] = useState<'slides' | 'history'>('slides');

  const currentItem = playlist.find((i) => i.id === activeItemId) || playlist[0] || null;
  const slides = currentItem ? currentItem.slides : [];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#0f121a] px-4 py-2 select-none">
      {/* Top Tabs */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('slides')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'slides'
                ? 'bg-[#22293d] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Slides
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-[#22293d] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            History <span className="text-[10px] px-1.5 py-0.2 bg-[#2d3650] rounded-full">{history.length}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Active Item: {currentItem ? currentItem.title : 'None'}</span>
        </div>
      </div>

      {/* Main Slide Carousel or History List */}
      {activeTab === 'slides' ? (
        <div className="flex-1 overflow-x-auto overflow-y-hidden flex items-center gap-3 py-1 scrollbar-thin">
          {slides.map((slide, idx) => {
            const isLive = liveItem?.id === currentItem?.id && liveIndex === idx;
            const isPreview = previewItem?.id === currentItem?.id && previewIndex === idx;

            return (
              <div
                key={slide.id || idx}
                onClick={() => setPreview(currentItem, idx)}
                onDoubleClick={() => goLive(currentItem, idx)}
                className={`flex-shrink-0 w-52 h-32 rounded-lg flex flex-col justify-between p-3 cursor-pointer transition-all border text-left group relative ${
                  isLive
                    ? 'bg-[#2d1217] border-red-500 shadow-lg shadow-red-500/20'
                    : isPreview
                    ? 'bg-[#12281d] border-emerald-500 shadow-md shadow-emerald-500/20'
                    : 'bg-[#171d2b] hover:bg-[#1e2538] border-[#293247]'
                }`}
              >
                {/* Card Header: Section Tag (SOLO, CHORUS, VERSE) & 3-dots */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                      isLive
                        ? 'bg-red-500 text-white font-extrabold'
                        : isPreview
                        ? 'bg-emerald-500 text-black font-extrabold'
                        : 'bg-[#242c40] text-gray-300'
                    }`}
                  >
                    {slide.sectionTag || `Slide ${idx + 1}`}
                  </span>
                  <button className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition">
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Body: Text Preview */}
                <div className="text-xs font-semibold text-gray-200 line-clamp-3 leading-relaxed whitespace-pre-wrap font-sans">
                  {slide.text}
                </div>

                {/* Footer status label */}
                <div className="flex items-center justify-between text-[10px] font-medium text-gray-400">
                  <span>#{idx + 1}</span>
                  {isLive && <span className="text-red-400 font-bold">ON AIR</span>}
                  {isPreview && !isLive && <span className="text-emerald-400 font-bold">PREVIEW</span>}
                </div>
              </div>
            );
          })}

          {/* Quick Add Slide Card at the end */}
          <div
            onClick={() => {
              if (!currentItem) return;
              const newSlide: Slide = {
                id: 'sl_' + Date.now(),
                sectionTag: 'VERSE',
                text: 'New slide content'
              };
              currentItem.slides.push(newSlide);
              setPreview(currentItem, currentItem.slides.length - 1);
            }}
            className="flex-shrink-0 w-36 h-32 rounded-lg border-2 border-dashed border-[#293247] hover:border-amber-400 bg-transparent flex flex-col items-center justify-center text-gray-400 hover:text-amber-400 cursor-pointer transition gap-2 group"
            title="Append a new slide to this item"
          >
            <Plus className="w-5 h-5 group-hover:scale-125 transition-transform" />
            <span className="text-xs font-bold">Add Slide</span>
          </div>
        </div>
      ) : (
        /* History Log View */
        <div className="flex-1 overflow-y-auto flex flex-col gap-2 p-1">
          {history.length === 0 ? (
            <div className="text-xs text-gray-500 text-center py-6">No presentation history yet.</div>
          ) : (
            history.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded bg-[#171d2b] border border-[#293247] text-xs"
              >
                <div>
                  <div className="font-bold text-white">{h.itemTitle}</div>
                  <div className="text-gray-300 truncate max-w-xl">{h.slideText}</div>
                </div>
                <div className="text-gray-400 font-mono text-[10px] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {h.timestamp}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
