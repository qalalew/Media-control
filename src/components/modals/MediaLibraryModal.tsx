import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { Image as ImageIcon, Upload, Film, FolderPlus, Plus, X, Layers, Play } from 'lucide-react';
import { PresentationItem, Slide } from '../../types';

export const MediaLibraryModal: React.FC = () => {
  const { isMediaModalOpen, setMediaModalOpen, addItemToPlaylist } = useContentStore();
  const { updateStyle, goLive } = usePresentationStore();

  const [deckTitle, setDeckTitle] = useState('Sermon Slide Deck (Canva / PPT)');
  const [importedDeckSlides, setImportedDeckSlides] = useState<{ name: string; url: string }[]>([]);

  // Default backgrounds
  const [backgrounds, setBackgrounds] = useState([
    {
      name: 'Synthwave Sunset Grid',
      type: 'gradient',
      url: 'radial-gradient(circle at 50% 60%, #1e1145 0%, #060314 85%)'
    },
    {
      name: 'Deep Navy Nebula',
      type: 'gradient',
      url: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #020617 80%)'
    },
    {
      name: 'Royal Church Gold',
      type: 'gradient',
      url: 'radial-gradient(circle at 50% 50%, #172554 0%, #090e1a 90%)'
    },
    {
      name: 'Warm Sanctuary Crimson',
      type: 'gradient',
      url: 'radial-gradient(circle at 50% 50%, #450a0a 0%, #0b0202 85%)'
    }
  ]);

  if (!isMediaModalOpen) return null;

  // Handle local image slide deck upload (pre-prepared slides!)
  const handleFilesChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newSlides: { name: string; url: string }[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      newSlides.push({ name: file.name, url });
    });

    setImportedDeckSlides((prev) => [...prev, ...newSlides]);
  };

  const createSlideDeckItem = () => {
    if (importedDeckSlides.length === 0) return;

    const deckItem: PresentationItem = {
      id: 'deck_' + Date.now(),
      type: 'deck',
      title: deckTitle || 'Imported Slide Deck',
      slides: importedDeckSlides.map((s, i) => ({
        id: 'deck_sl_' + Date.now() + '_' + i,
        sectionTag: `SLIDE ${i + 1}`,
        text: '', // visual slide (image background)
        bgType: 'image',
        bgValue: `url("${s.url}")`
      }))
    };

    addItemToPlaylist(deckItem);
    setImportedDeckSlides([]);
    setMediaModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-4xl h-[620px] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">Media Library & Pre-Prepared Slide Importer</h2>
          </div>
          <button onClick={() => setMediaModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Tabs */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Section: Pre-Prepared Slide Deck Importer */}
          <div className="w-1/2 p-6 border-r border-[#21283b] flex flex-col bg-[#0e121a]">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-sm text-white">Import Pre-Prepared Slides (PPT / Canva)</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Upload exported slide images (JPG, PNG, WebP) from PowerPoint or Canva. They will be bundled into a sequential multi-slide presentation item ready for live projection.
            </p>

            <div className="mb-3">
              <label className="text-xs text-gray-400 block mb-1">Slide Deck Title:</label>
              <input
                type="text"
                value={deckTitle}
                onChange={(e) => setDeckTitle(e.target.value)}
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>

            {/* Drag & Drop File Picker Box */}
            <label className="border-2 border-dashed border-[#2b354f] hover:border-indigo-500 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition bg-[#131722]/50 mb-3 group">
              <Upload className="w-8 h-8 text-gray-400 group-hover:text-indigo-400 group-hover:scale-110 transition-transform mb-2" />
              <span className="text-xs font-bold text-gray-300">Choose or Drag Slide Images</span>
              <span className="text-[10px] text-gray-500 mt-1">Supports multiple JPG, PNG, WebP</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFilesChosen}
                className="hidden"
              />
            </label>

            {/* Imported Thumbnails list */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-1.5">
              {importedDeckSlides.length === 0 ? (
                <div className="text-[11px] text-gray-500 text-center py-4">No slide images selected yet.</div>
              ) : (
                importedDeckSlides.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded bg-[#161c29] border border-[#232c3f] text-xs">
                    <span className="truncate max-w-[200px] text-gray-300 font-medium">#{idx + 1} {s.name}</span>
                    <button
                      onClick={() => setImportedDeckSlides((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-gray-500 hover:text-red-400 p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={createSlideDeckItem}
              disabled={importedDeckSlides.length === 0}
              className={`w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition mt-3 ${
                importedDeckSlides.length > 0
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create Slide Deck Item ({importedDeckSlides.length} slides)</span>
            </button>
          </div>

          {/* Right Section: Motion Backgrounds & Gradients */}
          <div className="w-1/2 p-6 flex flex-col bg-[#11151f]">
            <div className="flex items-center gap-2 mb-3">
              <Film className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Worship Backgrounds & Loops</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">
              Select or apply active presentation backgrounds for worship songs and scriptures:
            </p>

            <div className="grid grid-cols-2 gap-3 overflow-y-auto flex-1">
              {backgrounds.map((bg, idx) => (
                <div
                  key={idx}
                  onClick={() => updateStyle({ bgValue: bg.url, bgType: bg.type as any })}
                  className="aspect-video rounded-lg border border-[#2b354f] hover:border-emerald-400 p-3 flex flex-col justify-end cursor-pointer transition shadow-md group relative overflow-hidden"
                  style={{ background: bg.url, backgroundSize: 'cover' }}
                >
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <span className="text-[11px] font-bold bg-emerald-600 px-2 py-1 rounded text-white shadow">Apply to Live</span>
                  </div>
                  <div className="relative z-10 text-[11px] font-bold text-white drop-shadow truncate">
                    {bg.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
