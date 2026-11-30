import React from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';
import { ChevronLeft, ChevronRight, Square, Play, ShieldAlert, Sparkles, ZoomIn } from 'lucide-react';

export const ControlToolbar: React.FC = () => {
  const { playlist } = useContentStore();
  const {
    liveItem,
    liveIndex,
    previewItem,
    previewIndex,
    goLive,
    nextSlide,
    prevSlide,
    isBlackout,
    toggleBlackout,
    isClearText,
    toggleClearText,
    style,
    updateStyle
  } = usePresentationStore();

  const activeLiveItem = (liveItem?.id && playlist.find(p => p.id === liveItem.id)) || liveItem;
  const activePreviewItem = (previewItem?.id && playlist.find(p => p.id === previewItem.id)) || previewItem;

  const currentSection = activeLiveItem && activeLiveItem.slides[liveIndex]
    ? activeLiveItem.slides[liveIndex].sectionTag
    : (activePreviewItem && activePreviewItem.slides[previewIndex]
      ? activePreviewItem.slides[previewIndex].sectionTag
      : 'Chorus');

  const totalSlides = activeLiveItem && activeLiveItem.slides
    ? activeLiveItem.slides.length
    : (activePreviewItem && activePreviewItem.slides ? activePreviewItem.slides.length : 0);

  const currentNum = liveIndex >= 0 ? liveIndex + 1 : (previewIndex >= 0 ? previewIndex + 1 : 1);

  const isLiveActive = !!liveItem && !isBlackout;

  return (
    <div className="flex items-center justify-between px-4 py-2 border-y border-[#212738] bg-[#141824] select-none text-xs">
      {/* Left: Navigation Group */}
      <div className="flex items-center gap-2">
        <button
          onClick={prevSlide}
          className="flex items-center gap-1 px-3 py-1.5 rounded bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 transition font-medium"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center bg-[#1c2233] border border-[#2b354f] rounded overflow-hidden">
          <button onClick={prevSlide} className="px-2 py-1.5 hover:bg-[#252e45] text-gray-300">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="px-3 py-1.5 font-bold text-white min-w-[120px] text-center border-x border-[#2b354f]">
            {currentSection} {currentNum}/{totalSlides}
          </span>
          <button onClick={nextSlide} className="px-2 py-1.5 hover:bg-[#252e45] text-gray-300">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center: BIG GO LIVE / STOP BUTTON */}
      <div className="flex items-center gap-3">
        {isLiveActive ? (
          <button
            onClick={toggleBlackout}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-black text-sm tracking-wide shadow-lg shadow-red-600/30 transition transform active:scale-95"
            title="Stop presentation / Blank screen (B)"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>STOP</span>
          </button>
        ) : (
          <button
            onClick={() => goLive()}
            className="flex items-center gap-2 px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm tracking-wide shadow-lg shadow-emerald-600/30 transition transform active:scale-95"
            title="Take preview to live audience screen"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>GO LIVE</span>
          </button>
        )}

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1c2233] border border-[#2b354f] text-gray-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Animation:</span>
          <select
            value={style.transition}
            onChange={(e) => updateStyle({ transition: e.target.value as any })}
            className="bg-transparent text-white font-semibold outline-none cursor-pointer"
          >
            <option value="fade" className="bg-[#1c2233]">Fade</option>
            <option value="slide" className="bg-[#1c2233]">Slide</option>
            <option value="zoom" className="bg-[#1c2233]">Zoom</option>
            <option value="none" className="bg-[#1c2233]">Cut (Instant)</option>
          </select>
        </div>
      </div>

      {/* Right: Emergency Controls & Toggles */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleBlackout}
          className={`px-3 py-1.5 rounded font-medium border transition flex items-center gap-1.5 ${
            isBlackout
              ? 'bg-red-500 text-white border-red-500 shadow-md shadow-red-500/20'
              : 'bg-[#1c2233] hover:bg-[#252e45] text-gray-300 border-[#2b354f]'
          }`}
          title="Emergency Black Screen (B)"
        >
          <Square className="w-3.5 h-3.5" />
          <span>Blank (B)</span>
        </button>

        <button
          onClick={toggleClearText}
          className={`px-3 py-1.5 rounded font-medium border transition flex items-center gap-1.5 ${
            isClearText
              ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20'
              : 'bg-[#1c2233] hover:bg-[#252e45] text-gray-300 border-[#2b354f]'
          }`}
          title="Clear Text, Keep Background (C)"
        >
          <span>Clear (C)</span>
        </button>

        <div className="h-4 w-[1px] bg-[#2b354f] mx-1" />

        <button className="p-1.5 rounded bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-300 transition" title="Labels">
          <span>Labels</span>
        </button>

        <button className="p-1.5 rounded bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-300 transition" title="Zoom">
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
