import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { Megaphone, Plus, X, ArrowRight, Send } from 'lucide-react';
import { PresentationItem } from '../../types';

export const AnnouncementModal: React.FC = () => {
  const { isAnnouncementModalOpen, setAnnouncementModalOpen, addItemToPlaylist } = useContentStore();
  const { setOverlay, goLive } = usePresentationStore();

  const [announcements, setAnnouncements] = useState([
    {
      id: 'ann_1',
      title: 'Midweek Communion Service',
      description: 'Wednesday at 6:30 PM in the Main Sanctuary.\nBring your family for prayer and worship.',
      date: 'Every Wednesday'
    },
    {
      id: 'ann_2',
      title: 'Youth & Young Adults Conference 2026',
      description: 'Theme: "Ignited for Greater Works"\nRegistration is open in the main lobby after service.',
      date: 'December 12 - 14, 2026'
    },
    {
      id: 'ann_3',
      title: 'Water Baptism Service',
      description: 'Classes begin this Saturday morning at 10:00 AM.\nContact the church office to sign up.',
      date: 'Next Sunday'
    }
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('');

  if (!isAnnouncementModalOpen) return null;

  const handleAddAnnouncement = () => {
    if (!newTitle.trim()) return;
    setAnnouncements([
      ...announcements,
      {
        id: 'ann_' + Date.now(),
        title: newTitle,
        description: newDesc,
        date: newDate || 'Upcoming'
      }
    ]);
    setNewTitle('');
    setNewDesc('');
    setNewDate('');
  };

  const createAnnouncementSlide = (ann: typeof announcements[0]) => {
    const item: PresentationItem = {
      id: 'ann_item_' + Date.now(),
      type: 'announcement',
      title: `Notice: ${ann.title}`,
      slides: [
        {
          id: 'ann_sl_' + Date.now(),
          sectionTag: 'ANNOUNCEMENT',
          text: `${ann.title}\n\n${ann.description}`,
          reference: ann.date
        }
      ]
    };
    addItemToPlaylist(item);
    goLive(item, 0);
    setAnnouncementModalOpen(false);
  };

  const showAsTicker = (ann: typeof announcements[0]) => {
    setOverlay({
      type: 'announcement',
      title: ann.title.toUpperCase(),
      subtitle: `${ann.date} • ${ann.description.replace(/\n/g, ' ')}`,
      visible: true
    });
    setAnnouncementModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-3xl h-[580px] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-base">Church Announcement & Event Manager</h2>
          </div>
          <button onClick={() => setAnnouncementModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Create Announcement */}
          <div className="w-80 p-5 border-r border-[#21283b] bg-[#0e121a] flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase text-gray-400 tracking-wider">New Announcement</h3>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Title:</label>
                <input
                  type="text"
                  placeholder="e.g. Youth Fellowship"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Date / Time:</label>
                <input
                  type="text"
                  placeholder="e.g. This Saturday at 4 PM"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Details:</label>
                <textarea
                  rows={4}
                  placeholder="Announcement description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg p-2.5 text-xs text-white"
                />
              </div>
            </div>

            <button
              onClick={handleAddAnnouncement}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 mt-3 shadow-lg shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Announcement</span>
            </button>
          </div>

          {/* Right: Existing Announcements List */}
          <div className="flex-1 p-6 overflow-y-auto space-y-3 bg-[#11151f]">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-4 rounded-xl bg-[#161c28] border border-[#263147] flex flex-col justify-between gap-3 shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm text-white">{ann.title}</h4>
                    <span className="text-[11px] text-amber-400 font-medium px-2 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
                      {ann.date}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {ann.description}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#232c3f]">
                  <button
                    onClick={() => showAsTicker(ann)}
                    className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3852] text-xs font-semibold text-emerald-300 flex items-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Display as Lower Banner</span>
                  </button>
                  <button
                    onClick={() => createAnnouncementSlide(ann)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white flex items-center gap-1.5 transition shadow"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Project Full Slide</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
