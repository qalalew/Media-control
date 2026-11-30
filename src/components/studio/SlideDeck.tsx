import React, { useState, useEffect } from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';
import { MoreVertical, Plus, CheckCircle, Clock, GripVertical, ChevronLeft, ChevronRight, Trash2, Copy, Lock } from 'lucide-react';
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

  const {
    playlist,
    activeItemId,
    reorderSlides,
    addSlideToItem,
    deleteSlideFromItem
  } = useContentStore();

  const [activeTab, setActiveTab] = useState<'slides' | 'history'>('slides');
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [activeMenuIdx, setActiveMenuIdx] = useState<number | null>(null);

  const currentItem = playlist.find((i) => i.id === activeItemId) || playlist[0] || null;
  const slides = currentItem ? currentItem.slides : [];

  const isCurrentItemLive = liveItem?.id === currentItem?.id;

  // Keep previewItem in sync with currentItem on initial mount and when switching items
  useEffect(() => {
    if (currentItem) {
      if (!previewItem || previewItem.id !== currentItem.id) {
        setPreview(currentItem, 0);
      }
    }
  }, [currentItem?.id]);

  const handleReorder = (fromIdx: number, toIdx: number) => {
    if (!currentItem || fromIdx === toIdx) return;

    // STRICT SAFETY CHECK: Do not allow dragging or dropping if either position is the live slide
    if (isCurrentItemLive && (fromIdx === liveIndex || toIdx === liveIndex)) {
      return;
    }

    // 1. Calculate the new reordered slides array
    const newSlides = [...currentItem.slides];
    const [moved] = newSlides.splice(fromIdx, 1);
    newSlides.splice(toIdx, 0, moved);
    const updatedItem = { ...currentItem, slides: newSlides };

    // 2. Dispatch to content store
    reorderSlides(currentItem.id, fromIdx, toIdx);

    // 3. Keep preview synced with reordered slide using the fresh item
    if (previewItem?.id === currentItem.id) {
      let newPreviewIdx = previewIndex;
      if (previewIndex === fromIdx) {
        newPreviewIdx = toIdx;
      } else if (fromIdx < previewIndex && toIdx >= previewIndex) {
        newPreviewIdx = previewIndex - 1;
      } else if (fromIdx > previewIndex && toIdx <= previewIndex) {
        newPreviewIdx = previewIndex + 1;
      }
      setPreview(updatedItem, newPreviewIdx);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    // PREVENT DRAGGING IF THE SLIDE IS CURRENTLY LIVE (ON AIR)
    if (isCurrentItemLive && index === liveIndex) {
      e.preventDefault();
      return;
    }
    setDraggedIdx(index);
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();

    // PREVENT DROPPING ONTO THE LIVE SLIDE
    if (isCurrentItemLive && index === liveIndex) {
      e.dataTransfer.dropEffect = 'none';
      if (dragOverIdx !== null) setDragOverIdx(null);
      return;
    }

    e.dataTransfer.dropEffect = 'move';
    if (dragOverIdx !== index) {
      setDragOverIdx(index);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();

    // Prevent drop onto or from live slide
    if (isCurrentItemLive && (targetIndex === liveIndex || draggedIdx === liveIndex)) {
      setDraggedIdx(null);
      setDragOverIdx(null);
      return;
    }

    if (draggedIdx !== null && draggedIdx !== targetIndex) {
      handleReorder(draggedIdx, targetIndex);
    }
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const duplicateSlide = (idx: number) => {
    if (!currentItem) return;
    const target = slides[idx];
    if (!target) return;
    const copy: Slide = {
      id: 'sl_' + Date.now(),
      sectionTag: target.sectionTag,
      text: target.text,
      reference: target.reference
    };
    addSlideToItem(currentItem.id, copy);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#0f121a] px-4 py-2 select-none">
      {/* Top Tabs & Active Status */}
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

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-gray-400 hidden sm:inline">
            Click to Preview • Drag cards to reorder (Live slide is locked)
          </span>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Active Item: {currentItem ? currentItem.title : 'None'}</span>
          </div>
        </div>
      </div>

      {/* Main Slide Carousel or History List */}
      {activeTab === 'slides' ? (
        <div className="flex-1 overflow-x-auto overflow-y-hidden flex items-center gap-3 py-1 scrollbar-thin">
          {slides.map((slide, idx) => {
            const isLive = isCurrentItemLive && liveIndex === idx;
            const isPreview = previewItem?.id === currentItem?.id && previewIndex === idx;
            const isBeingDragged = draggedIdx === idx;
            const isTargeted = dragOverIdx === idx && draggedIdx !== idx;

            return (
              <div
                key={slide.id || idx}
                draggable={!isLive}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                onClick={() => setPreview(currentItem, idx)}
                onDoubleClick={() => goLive(currentItem, idx)}
                className={`flex-shrink-0 w-52 h-32 rounded-lg flex flex-col justify-between p-3 transition-all border text-left group relative ${
                  isLive
                    ? 'bg-[#2d1217] border-red-500 shadow-lg shadow-red-500/20 cursor-default'
                    : 'cursor-grab active:cursor-grabbing'
                } ${
                  isBeingDragged
                    ? 'opacity-40 scale-95 border-dashed border-amber-400 bg-[#161a24]'
                    : isTargeted
                    ? 'ring-2 ring-amber-400 scale-[1.02] border-amber-400 bg-[#1a2338]'
                    : isLive
                    ? ''
                    : isPreview
                    ? 'bg-[#12281d] border-emerald-500 shadow-md shadow-emerald-500/20'
                    : 'bg-[#171d2b] hover:bg-[#1e2538] border-[#293247]'
                }`}
                title={
                  isLive
                    ? 'ON AIR: This slide is currently displayed on the audience screen and cannot be dragged or reordered.'
                    : 'Click to Preview, Double-click to Go Live. Drag and drop to rearrange order.'
                }
              >
                {/* Card Header: Drag Grip/Lock, Section Tag (SOLO, CHORUS, VERSE) & controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {isLive ? (
                      <Lock className="w-3.5 h-3.5 text-red-400" title="Slide locked while ON AIR" />
                    ) : (
                      <GripVertical className="w-3.5 h-3.5 text-gray-500 group-hover:text-gray-300 transition-colors" />
                    )}
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                        isLive
                          ? 'bg-red-500 text-white font-extrabold flex items-center gap-1'
                          : isPreview
                          ? 'bg-emerald-500 text-black font-extrabold'
                          : 'bg-[#242c40] text-gray-300'
                      }`}
                    >
                      {slide.sectionTag || `Slide ${idx + 1}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Quick Move Left / Right buttons (Disabled for live slide or if target is live) */}
                    {!isLive && (
                      <>
                        {idx > 0 && !(isCurrentItemLive && idx - 1 === liveIndex) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReorder(idx, idx - 1);
                            }}
                            className="p-0.5 rounded text-gray-400 hover:text-white hover:bg-[#252f47] opacity-0 group-hover:opacity-100 transition"
                            title="Move slide left"
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </button>
                        )}
                        {idx < slides.length - 1 && !(isCurrentItemLive && idx + 1 === liveIndex) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReorder(idx, idx + 1);
                            }}
                            className="p-0.5 rounded text-gray-400 hover:text-white hover:bg-[#252f47] opacity-0 group-hover:opacity-100 transition"
                            title="Move slide right"
                          >
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        )}
                      </>
                    )}

                    {/* Menu button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuIdx(activeMenuIdx === idx ? null : idx);
                      }}
                      className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition p-0.5"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Dropdown Menu */}
                {activeMenuIdx === idx && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-2 top-8 z-30 bg-[#161c28] border border-[#2b364e] rounded-lg shadow-xl py-1 w-32 text-xs text-gray-300 animate-fade-in"
                  >
                    <button
                      onClick={() => {
                        duplicateSlide(idx);
                        setActiveMenuIdx(null);
                      }}
                      className="w-full px-2.5 py-1.5 flex items-center gap-2 hover:bg-[#232d42] hover:text-white text-left"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Duplicate</span>
                    </button>
                    {slides.length > 1 && !isLive && (
                      <button
                        onClick={() => {
                          if (currentItem) deleteSlideFromItem(currentItem.id, idx);
                          setActiveMenuIdx(null);
                        }}
                        className="w-full px-2.5 py-1.5 flex items-center gap-2 hover:bg-red-500/20 text-red-400 text-left"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Card Body: Text Preview */}
                <div className="text-xs font-semibold text-gray-200 line-clamp-3 leading-relaxed whitespace-pre-wrap font-sans">
                  {slide.text}
                </div>

                {/* Footer status label */}
                <div className="flex items-center justify-between text-[10px] font-medium text-gray-400">
                  <span className="font-mono">#{idx + 1}</span>
                  {isLive && (
                    <span className="text-red-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      ON AIR (LOCKED)
                    </span>
                  )}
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
              addSlideToItem(currentItem.id, newSlide);
              setPreview(currentItem, slides.length);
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
