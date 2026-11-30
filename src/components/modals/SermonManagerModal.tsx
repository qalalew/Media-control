import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { FileText, Plus, X, Check, ArrowRight } from 'lucide-react';
import { PresentationItem, Slide } from '../../types';

export const SermonManagerModal: React.FC = () => {
  const { isSermonModalOpen, setSermonModalOpen, addItemToPlaylist } = useContentStore();
  const { setPreview } = usePresentationStore();

  const [title, setTitle] = useState('Walking in Divine Grace');
  const [preacher, setPreacher] = useState('Pastor Samuel');
  const [date, setDate] = useState('Sunday Morning Service');
  const [mainScripture, setMainScripture] = useState('Romans 8:28');
  const [pointsText, setPointsText] = useState(
    'Point 1: Grace is Unmerited Favor\nGod\'s love does not depend on our performance.\n\nPoint 2: Trusting Through the Storm\nRomans 8:28 - Everything works for good according to His purpose.\n\nPoint 3: Walking by Faith\nPhilippians 4:13 - We can do all things through Christ who strengthens us.\n\nClosing Declaration\nWe will not be shaken, for God is our refuge!'
  );

  if (!isSermonModalOpen) return null;

  const handleCreateSermon = () => {
    if (!title.trim()) return;

    // Title slide
    const slides: Slide[] = [
      {
        id: 'srm_title',
        sectionTag: 'SERMON TITLE',
        text: `${title}\n${preacher} • ${mainScripture}`,
        reference: mainScripture
      }
    ];

    // Split points
    const pointBlocks = pointsText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    pointBlocks.forEach((block, idx) => {
      slides.push({
        id: 'srm_pt_' + idx,
        sectionTag: `POINT ${idx + 1}`,
        text: block,
        reference: mainScripture
      });
    });

    const sermonItem: PresentationItem = {
      id: 'sermon_' + Date.now(),
      type: 'sermon',
      title: `${title} (${preacher})`,
      subtitle: mainScripture,
      author: preacher,
      slides
    };

    addItemToPlaylist(sermonItem);
    setPreview(sermonItem, 0);
    setSermonModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-3xl h-[600px] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">Sermon Preparation & Outline Module</h2>
          </div>
          <button onClick={() => setSermonModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#0e121a]">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">Sermon Title:</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Walking in Divine Grace"
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">Preacher / Minister:</label>
              <input
                type="text"
                value={preacher}
                onChange={(e) => setPreacher(e.target.value)}
                placeholder="e.g. Pastor Samuel"
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">Main Scripture Reference:</label>
              <input
                type="text"
                value={mainScripture}
                onChange={(e) => setMainScripture(e.target.value)}
                placeholder="e.g. Romans 8:28"
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1 font-semibold">Service Occasion / Date:</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400 font-semibold">
                Sermon Points & Scripture Notes (Separate points with a blank line):
              </label>
              <span className="text-[11px] text-gray-400 font-mono">
                {pointsText.split(/\n\s*\n/).filter(Boolean).length + 1} slides will be generated
              </span>
            </div>
            <textarea
              rows={8}
              value={pointsText}
              onChange={(e) => setPointsText(e.target.value)}
              className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg p-3 text-xs font-mono text-gray-200 leading-relaxed outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#21283b] bg-[#10141f] flex justify-end gap-3">
          <button
            onClick={() => setSermonModalOpen(false)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateSermon}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
          >
            <ArrowRight className="w-4 h-4" />
            <span>Generate Sermon Slides & Add to Service</span>
          </button>
        </div>
      </div>
    </div>
  );
};
