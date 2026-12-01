import React, { useState, useEffect } from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import { useContentStore } from '../../store/useContentStore';
import {
  MoreVertical,
  Plus,
  CheckCircle,
  Clock,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Copy,
  Lock,
  Edit3,
  X,
  Eye,
  Play,
  Sparkles,
  Calendar
} from 'lucide-react';
import { Slide } from '../../types';

const SECTION_PRESETS = [
  'VERSE 1',
  'VERSE 2',
  'CHORUS',
  'BRIDGE',
  'SOLO',
  'INTRO',
  'OUTRO',
  'TAG',
  'SCRIPTURE',
  'POINT'
];

export const SlideDeck: React.FC = () => {
  const {
    previewItem,
    previewIndex,
    setPreview,
    liveItem,
    liveIndex,
    goLive,
    history,
    style
  } = usePresentationStore();

  const {
    planTitle,
    playlist,
    activeItemId,
    setActiveItem,
    setPlannerModalOpen,
    reorderSlides,
    addSlideToItem,
    deleteSlideFromItem,
    updateSlideInItem
  } = useContentStore();

  const [activeTab, setActiveTab] = useState<'slides' | 'history'>('slides');
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [activeMenuIdx, setActiveMenuIdx] = useState<number | null>(null);

  // Slide Writer / Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // null = new slide, number = edit slide
  const [editorTag, setEditorTag] = useState('VERSE 1');
  const [editorText, setEditorText] = useState('');
  const [editorReference, setEditorReference] = useState('');
  const [insertPosition, setInsertPosition] = useState<'end' | 'after_current'>('end');

  const currentItem = playlist.find((i) => i.id === activeItemId) || playlist[0] || null;
  const slides = currentItem ? currentItem.slides : [];

  const isCurrentItemLive = liveItem?.id === currentItem?.id;

  // Keep previewItem in sync with currentItem on initial mount, item switch, or slide edits
  useEffect(() => {
    if (currentItem) {
      if (!previewItem || previewItem.id !== currentItem.id) {
        setPreview(currentItem, 0);
      } else if (currentItem.slides.length > 0 && previewIndex >= currentItem.slides.length) {
        setPreview(currentItem, currentItem.slides.length - 1);
      }
    }
  }, [currentItem?.id, currentItem?.slides.length]);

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

  // Open Writer Modal for New Slide
  const openNewSlideEditor = () => {
    setEditingIndex(null);
    setEditorTag('VERSE 1');
    setEditorText('');
    setEditorReference('');
    setInsertPosition('end');
    setIsEditorOpen(true);
  };

  // Open Editor Modal for Existing Slide
  const openEditSlideEditor = (idx: number) => {
    if (!currentItem || !currentItem.slides[idx]) return;
    const target = currentItem.slides[idx];
    setEditingIndex(idx);
    setEditorTag(target.sectionTag || 'VERSE 1');
    setEditorText(target.text || '');
    setEditorReference(target.reference || '');
    setIsEditorOpen(true);
    setActiveMenuIdx(null);
  };

  // Save Slide (New or Edited)
  const handleSaveSlide = (andGoLive = false) => {
    if (!currentItem) return;
    const trimmedText = editorText.trim();
    if (!trimmedText) {
      alert('Please enter slide content before saving.');
      return;
    }

    const tag = editorTag.trim().toUpperCase() || 'VERSE';
    const ref = editorReference.trim() || undefined;

    if (editingIndex !== null) {
      // 1. Update Existing Slide
      updateSlideInItem(currentItem.id, editingIndex, {
        sectionTag: tag,
        text: trimmedText,
        reference: ref
      });

      const updatedSlides = currentItem.slides.map((s, i) =>
        i === editingIndex ? { ...s, sectionTag: tag, text: trimmedText, reference: ref } : s
      );
      const updatedItem = { ...currentItem, slides: updatedSlides };

      setPreview(updatedItem, editingIndex);
      if (andGoLive) {
        goLive(updatedItem, editingIndex);
      }
    } else {
      // 2. Add New Slide
      const newSlide: Slide = {
        id: 'sl_' + Date.now(),
        sectionTag: tag,
        text: trimmedText,
        reference: ref
      };

      const targetIdx =
        insertPosition === 'after_current' && previewIndex >= 0
          ? previewIndex + 1
          : currentItem.slides.length;

      addSlideToItem(currentItem.id, newSlide, targetIdx);

      const updatedSlides = [...currentItem.slides];
      updatedSlides.splice(targetIdx, 0, newSlide);
      const updatedItem = { ...currentItem, slides: updatedSlides };

      setPreview(updatedItem, targetIdx);
      if (andGoLive) {
        goLive(updatedItem, targetIdx);
      }
    }

    setIsEditorOpen(false);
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
    addSlideToItem(currentItem.id, copy, idx + 1);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#0f121a] px-4 py-2 select-none">
      {/* Loaded Service Plan / Playlist Strip */}
      <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-[#1c2334] overflow-x-auto scrollbar-thin">
        <button
          onClick={() => setPlannerModalOpen(true)}
          className="flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#1a2133] hover:bg-[#242e47] border border-[#2c3854] text-[11px] font-bold text-indigo-300 transition"
          title="Open Service Planner to edit the plan or select a template"
        >
          <Calendar className="w-3 h-3" />
          <span className="truncate max-w-[140px]">{planTitle || 'Service Plan'}</span>
          <span className="px-1 py-0.2 rounded bg-indigo-500/20 text-[10px] font-mono">
            {playlist.length}
          </span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin py-0.5">
          {playlist.map((item, i) => {
            const isActiveDeck = currentItem?.id === item.id;
            const isItemLive = liveItem?.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveItem(item.id);
                  setPreview(item, 0);
                }}
                className={`flex-shrink-0 px-2.5 py-1 rounded-md text-[11px] font-semibold transition flex items-center gap-1.5 border ${
                  isActiveDeck
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-sm'
                    : isItemLive
                    ? 'bg-red-500/15 border-red-500/40 text-red-300'
                    : 'bg-[#151a26] hover:bg-[#1c2333] border-[#242c40] text-gray-300 hover:text-white'
                }`}
                title={`${item.title} (${item.slides.length} slides) — Click to open in deck & preview`}
              >
                {isItemLive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                )}
                <span className="font-mono text-[10px] opacity-60">{i + 1}.</span>
                <span className="truncate max-w-[150px]">{item.title}</span>
                <span className="text-[10px] opacity-50 font-mono">({item.slides.length})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Tabs & Active Status */}
      <div className="flex items-center justify-between pb-1.5">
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
                      <span title="Slide locked while ON AIR" className="inline-flex">
                        <Lock className="w-3.5 h-3.5 text-red-400" />
                      </span>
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

                    {/* Edit button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditSlideEditor(idx);
                      }}
                      className="p-0.5 rounded text-gray-400 hover:text-amber-400 hover:bg-[#252f47] opacity-0 group-hover:opacity-100 transition"
                      title="Edit slide content"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>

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
                      onClick={() => openEditSlideEditor(idx)}
                      className="w-full px-2.5 py-1.5 flex items-center gap-2 hover:bg-[#232d42] hover:text-amber-300 text-left"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Content</span>
                    </button>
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

          {/* "+ Add Slide" Card (Opens Slide Writer & Editor Dialog) */}
          <div
            onClick={openNewSlideEditor}
            className="flex-shrink-0 w-36 h-32 rounded-lg border-2 border-dashed border-[#293247] hover:border-amber-400 bg-transparent flex flex-col items-center justify-center text-gray-400 hover:text-amber-400 cursor-pointer transition gap-2 group"
            title="Compose and write a new slide before adding it"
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

      {/* Slide Writer & Editor Modal Dialog */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121622] border border-[#263147] rounded-xl w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden text-white animate-fade-in select-text">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#21283b] bg-[#0e121a]">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm">
                  {editingIndex !== null ? `Edit Slide #${editingIndex + 1}` : 'Compose & Add New Slide'}
                </h3>
                <span className="text-[11px] text-gray-400 px-2 py-0.5 rounded bg-[#1c2233]">
                  {currentItem?.title}
                </span>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Section Tag Preset Chips */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1.5">
                  Section Tag / Label:
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {SECTION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEditorTag(preset)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase transition ${
                        editorTag === preset
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-[#1c2233] text-gray-300 hover:bg-[#252e45] hover:text-white border border-[#2b354f]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={editorTag}
                  onChange={(e) => setEditorTag(e.target.value.toUpperCase())}
                  placeholder="Or enter custom label (e.g. REFRAIN, CHORUS 2, PRAYER)..."
                  className="w-full bg-[#181d2a] border border-[#2b354f] rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 font-mono uppercase"
                />
              </div>

              {/* Slide Content Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-gray-300 font-semibold">
                    Slide Lyrics / Text Content:
                  </label>
                  <span className="text-[10px] text-gray-400">
                    Supports English & Amharic (ግዕዝ) Unicode
                  </span>
                </div>
                <textarea
                  autoFocus
                  rows={5}
                  value={editorText}
                  onChange={(e) => setEditorText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      handleSaveSlide(false);
                    }
                  }}
                  placeholder="Type or paste slide lyrics, sermon points, or scripture here..."
                  className="w-full bg-[#181d2a] border border-[#2b354f] rounded-lg p-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-400 font-sans leading-relaxed resize-none"
                />
              </div>

              {/* Reference / Subtitle (Optional) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">
                    Scripture / Author Reference (Optional):
                  </label>
                  <input
                    type="text"
                    value={editorReference}
                    onChange={(e) => setEditorReference(e.target.value)}
                    placeholder="e.g. John 3:16 or Dunsin Oyekan"
                    className="w-full bg-[#181d2a] border border-[#2b354f] rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Placement position if adding new slide */}
                {editingIndex === null && (
                  <div>
                    <label className="block text-gray-300 font-semibold mb-1">
                      Placement:
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
                        <input
                          type="radio"
                          name="insertPos"
                          checked={insertPosition === 'end'}
                          onChange={() => setInsertPosition('end')}
                          className="accent-amber-400"
                        />
                        <span>Append at End</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
                        <input
                          type="radio"
                          name="insertPos"
                          checked={insertPosition === 'after_current'}
                          onChange={() => setInsertPosition('after_current')}
                          className="accent-amber-400"
                        />
                        <span>After Slide #{previewIndex + 1}</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Preview Box */}
              <div>
                <label className="block text-gray-400 font-semibold text-[11px] mb-1.5 flex items-center gap-1">
                  <Eye className="w-3 h-3 text-emerald-400" />
                  <span>Real-Time Screen Preview:</span>
                </label>
                <div
                  className="aspect-video w-full rounded-lg overflow-hidden border border-[#2b354e] bg-black p-4 text-center flex flex-col items-center justify-center relative shadow-inner"
                  style={{
                    background: style.bgValue || '#0a0d14',
                    backgroundSize: 'cover'
                  }}
                >
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-1.5">
                    {editorTag || 'VERSE 1'}
                  </span>
                  <p
                    className="text-white text-sm font-bold whitespace-pre-wrap line-clamp-4 leading-snug max-w-[95%] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                    style={{
                      fontFamily: style.fontFamily,
                      color: style.textColor
                    }}
                  >
                    {editorText.trim() || 'Slide text preview will appear here as you type...'}
                  </p>
                  {editorReference.trim() && (
                    <span className="absolute bottom-2 text-[10px] text-gray-400">
                      {editorReference.trim()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#21283b] bg-[#0e121a]">
              <span className="text-[11px] text-gray-400">
                Press <span className="font-mono text-gray-300 bg-[#1c2233] px-1 py-0.5 rounded">Ctrl + Enter</span> to save
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#1c2233] hover:bg-[#252e45] text-gray-300 font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSlide(false)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 transition shadow-md shadow-emerald-600/20"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{editingIndex !== null ? 'Save & Preview' : 'Add & Preview Slide'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSlide(true)}
                  className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1.5 transition shadow-md shadow-red-600/20"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{editingIndex !== null ? 'Save & Go Live' : 'Add & Go Live'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
