import React from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';
import { Eye, Radio } from 'lucide-react';

export const DualMonitorStage: React.FC = () => {
  const { playlist } = useContentStore();
  const {
    previewItem,
    previewIndex,
    liveItem,
    liveIndex,
    isBlackout,
    isClearText,
    isLogoActive,
    style,
    overlay
  } = usePresentationStore();

  // Always resolve the freshest item from playlist by id to guarantee 100% sync with SlideDeck
  const activePreviewItem = (previewItem?.id && playlist.find(p => p.id === previewItem.id)) || previewItem;
  const previewSlide = activePreviewItem && activePreviewItem.slides && activePreviewItem.slides[previewIndex]
    ? activePreviewItem.slides[previewIndex]
    : null;

  const activeLiveItem = (liveItem?.id && playlist.find(p => p.id === liveItem.id)) || liveItem;
  const liveSlide = activeLiveItem && activeLiveItem.slides && activeLiveItem.slides[liveIndex]
    ? activeLiveItem.slides[liveIndex]
    : null;

  return (
    <div className="grid grid-cols-2 gap-4 px-4 py-3 select-none">
      {/* 1. PREVIEW MONITOR (Left) */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between pb-1 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              PREVIEW
            </span>
            <span className="text-xs text-gray-400 font-medium truncate max-w-[220px]">
              {activePreviewItem && activePreviewItem.slides
                ? `${activePreviewItem.title} (${Math.min(previewIndex + 1, activePreviewItem.slides.length)}/${activePreviewItem.slides.length})`
                : 'Idle'}
            </span>
          </div>
        </div>

        {/* 16:9 Preview Screen Box */}
        <div
          className="relative aspect-video w-full rounded-lg overflow-hidden border border-emerald-500/40 bg-black shadow-2xl flex items-center justify-center p-6 text-center"
          style={{
            background: previewSlide?.bgValue || style.bgValue || '#0a0d14',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {previewSlide ? (
            <div className="relative z-10 w-full max-h-full flex flex-col items-center justify-center">
              {previewSlide.sectionTag && (
                <span className="text-xs font-bold text-amber-400 tracking-wider uppercase mb-2 opacity-85">
                  {previewSlide.sectionTag}
                </span>
              )}
              <h2
                className="font-bold leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] max-w-[95%] whitespace-pre-wrap break-words"
                style={{
                  fontSize: `clamp(18px, 2.5vw, ${style.fontSize * 0.55}px)`,
                  fontFamily: style.fontFamily,
                  color: style.textColor,
                  fontStyle: style.isItalic ? 'italic' : 'normal',
                  fontWeight: style.isBold ? 700 : 400
                }}
              >
                {previewSlide.text}
              </h2>
            </div>
          ) : (
            <div className="text-gray-500 text-xs font-mono">No Preview Selected</div>
          )}

          {/* Grid lines overlay for studio look */}
          <div className="absolute inset-0 border border-white/5 pointer-events-none rounded-lg" />
        </div>
      </div>

      {/* 2. LIVE OUTPUT MONITOR (Right) */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between pb-1 px-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/40 flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              LIVE OUTPUT
            </span>
            <span className="text-xs text-gray-400 font-medium truncate max-w-[220px]">
              {activeLiveItem && activeLiveItem.slides
                ? `${activeLiveItem.title} (${liveIndex + 1}/${activeLiveItem.slides.length})`
                : 'On Air: Black/Empty'}
            </span>
          </div>
          {isBlackout && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/30">
              BLACKOUT
            </span>
          )}
          {isClearText && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
              TEXT CLEARED
            </span>
          )}
        </div>

        {/* 16:9 Live Output Screen Box */}
        <div
          className={`relative aspect-video w-full rounded-lg overflow-hidden border shadow-2xl flex items-center justify-center p-6 text-center transition-all ${
            isBlackout ? 'border-red-500/80 bg-black' : 'border-red-500/40 bg-black'
          }`}
          style={{
            background: isBlackout
              ? '#000000'
              : (liveSlide?.bgValue || style.bgValue || '#0a0d14'),
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {!isBlackout && isLogoActive && (
            <div className="relative z-20 flex flex-col items-center justify-center animate-fade-in">
              <div className="w-16 h-16 rounded-full border-2 border-amber-300/40 flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(251,191,36,0.3)]">
                <span className="text-2xl font-serif text-amber-300">✝</span>
              </div>
              <h1 className="text-xl font-bold tracking-widest text-amber-200">AGAPE</h1>
              <p className="text-xs uppercase tracking-widest text-indigo-300">Worship & Ministry</p>
            </div>
          )}

          {!isBlackout && !isLogoActive && liveSlide && (
            <div className={`relative z-10 w-full max-h-full flex flex-col items-center justify-center transition-opacity duration-200 ${
              isClearText ? 'opacity-0' : 'opacity-100'
            }`}>
              {liveSlide.sectionTag && (
                <span className="text-xs font-bold text-amber-400 tracking-wider uppercase mb-2 opacity-85">
                  {liveSlide.sectionTag}
                </span>
              )}
              <h2
                className="font-bold leading-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] max-w-[95%] whitespace-pre-wrap break-words"
                style={{
                  fontSize: `clamp(18px, 2.5vw, ${style.fontSize * 0.55}px)`,
                  fontFamily: style.fontFamily,
                  color: style.textColor,
                  fontStyle: style.isItalic ? 'italic' : 'normal',
                  fontWeight: style.isBold ? 700 : 400
                }}
              >
                {liveSlide.text}
              </h2>
            </div>
          )}

          {/* Active Lower-Third Overlay Banner if triggered */}
          {!isBlackout && overlay && overlay.visible && (
            <div className="absolute bottom-4 left-6 right-6 z-30 bg-black/80 backdrop-blur-md border border-white/20 rounded-md p-2.5 text-center shadow-2xl animate-slide-up">
              <div className="text-sm font-bold text-white">{overlay.title}</div>
              {overlay.subtitle && <div className="text-xs text-amber-400 font-medium">{overlay.subtitle}</div>}
            </div>
          )}

          {/* Red On-Air Corner Indicator */}
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-[10px] font-mono text-gray-300">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span>ON-AIR</span>
          </div>
        </div>
      </div>
    </div>
  );
};
