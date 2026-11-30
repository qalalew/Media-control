import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { Music, Plus, Search, Trash2, Edit3, Check, X, ArrowRight } from 'lucide-react';
import { PresentationItem, Slide } from '../../types';

export const SongManagerModal: React.FC = () => {
  const { isSongModalOpen, setSongModalOpen, addItemToPlaylist } = useContentStore();
  const { setPreview, goLive } = usePresentationStore();

  const [search, setSearch] = useState('');
  const [editingSong, setEditingSong] = useState<PresentationItem | null>(null);

  // Initial local songs
  const [songs, setSongs] = useState<PresentationItem[]>([
    {
      id: 's_dunsin_1',
      type: 'song',
      title: 'You Have Captured My Heart',
      author: 'Dunsin Oyekan',
      category: 'Worship',
      slides: [
        { id: '1', sectionTag: 'SOLO', text: 'You have captured my heart\nconsumed my heart' },
        { id: '2', sectionTag: 'CHORUS', text: 'With your love\nWith your love' },
        { id: '3', sectionTag: 'VERSE 1', text: '(Repeat 2x)\nMy heart is for you' },
        { id: '4', sectionTag: 'VERSE 2', text: 'All\nAll to Jesus I surrender' },
        { id: '5', sectionTag: 'CHORUS', text: 'You have captured my heart\nconsumed my heart' },
        { id: '6', sectionTag: 'CHORUS UP NEXT', text: 'With your love\nJesus, your love' }
      ]
    },
    {
      id: 's_amh_1',
      type: 'song',
      title: 'እግዚአብሔር መልካም ነው (God is Good)',
      author: 'Worship Team',
      category: 'Praise',
      slides: [
        { id: 'amh_1', sectionTag: 'VERSE 1', text: 'እግዚአብሔር መልካም ነው\nምህረቱ ለዘላለም ነው\nእግዚአብሔር መልካም ነው' },
        { id: 'amh_2', sectionTag: 'CHORUS', text: 'ሃሌ ሉያ ለእግዚአብሔር\nሃሌ ሉያ ለዘላለም\nስሙ የተመሰገነ ይሁን' },
        { id: 'amh_3', sectionTag: 'VERSE 2', text: 'በህይወቴ ሙሉ ያደረገውን\nቸርነቱን አስባለሁ\nአመሰግነዋለሁ' }
      ]
    },
    {
      id: 's_way_maker',
      type: 'song',
      title: 'Way Maker',
      author: 'Sinach',
      category: 'Worship',
      slides: [
        { id: 'wm_1', sectionTag: 'VERSE 1', text: 'You are here, moving in our midst\nI worship You, I worship You' },
        { id: 'wm_2', sectionTag: 'CHORUS', text: 'Way Maker, Miracle Worker\nPromise Keeper, Light in the darkness\nMy God, that is who You are' }
      ]
    }
  ]);

  // Form states for creating/editing
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formCategory, setFormCategory] = useState('Worship');
  const [formRawLyrics, setFormRawLyrics] = useState('');

  if (!isSongModalOpen) return null;

  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.author && s.author.toLowerCase().includes(search.toLowerCase())) ||
      s.slides.some((sl) => sl.text.toLowerCase().includes(search.toLowerCase()))
  );

  const startNewSong = () => {
    setEditingSong({
      id: 'song_' + Date.now(),
      type: 'song',
      title: '',
      author: '',
      category: 'Worship',
      slides: []
    });
    setFormTitle('');
    setFormAuthor('');
    setFormCategory('Worship');
    setFormRawLyrics('');
  };

  const handleSaveSong = () => {
    if (!formTitle.trim()) return;

    // Parse slides: split by double line breaks or section headers
    const blocks = formRawLyrics.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const parsedSlides: Slide[] = blocks.map((block, i) => {
      let tag = 'VERSE';
      let content = block;

      if (/^\[?(chorus|refrain)\]?/i.test(block)) {
        tag = 'CHORUS';
        content = block.replace(/^\[?(chorus|refrain)\]?:?\s*/i, '');
      } else if (/^\[?(verse\s*\d*)\]?/i.test(block)) {
        tag = block.match(/^\[?(verse\s*\d*)\]?/i)?.[1].toUpperCase() || 'VERSE';
        content = block.replace(/^\[?(verse\s*\d*)\]?:?\s*/i, '');
      } else if (/^\[?bridge\]?/i.test(block)) {
        tag = 'BRIDGE';
        content = block.replace(/^\[?bridge\]?:?\s*/i, '');
      }

      return {
        id: 'sl_' + Date.now() + '_' + i,
        sectionTag: tag,
        text: content
      };
    });

    const newSong: PresentationItem = {
      id: editingSong ? editingSong.id : 'song_' + Date.now(),
      type: 'song',
      title: formTitle,
      author: formAuthor,
      category: formCategory,
      slides: parsedSlides.length > 0 ? parsedSlides : [{ id: 's1', sectionTag: 'VERSE 1', text: formRawLyrics }]
    };

    setSongs((prev) => {
      const idx = prev.findIndex((s) => s.id === newSong.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = newSong;
        return copy;
      }
      return [newSong, ...prev];
    });

    setEditingSong(null);
  };

  const addSongToService = (song: PresentationItem) => {
    addItemToPlaylist(song);
    setPreview(song, 0);
    setSongModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-4xl h-[640px] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">Worship Song Management</h2>
          </div>
          <button
            onClick={() => setSongModalOpen(false)}
            className="text-gray-400 hover:text-white p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Column: Song List & Search */}
          <div className="w-80 border-r border-[#21283b] flex flex-col p-4 bg-[#0e121a]">
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search title, lyrics, author..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={startNewSong}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition mb-3 shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Song</span>
            </button>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => {
                    setEditingSong(song);
                    setFormTitle(song.title);
                    setFormAuthor(song.author || '');
                    setFormCategory(song.category || 'Worship');
                    setFormRawLyrics(song.slides.map((s) => `[${s.sectionTag}]\n${s.text}`).join('\n\n'));
                  }}
                  className={`p-2.5 rounded-lg border cursor-pointer transition flex items-center justify-between group ${
                    editingSong?.id === song.id
                      ? 'bg-indigo-600/20 border-indigo-500'
                      : 'bg-[#151a24] hover:bg-[#1b2230] border-[#252c3d]'
                  }`}
                >
                  <div className="overflow-hidden pr-2">
                    <div className="font-bold text-xs text-white truncate">{song.title}</div>
                    <div className="text-[10px] text-gray-400 truncate">
                      {song.author || 'Unknown'} • {song.slides.length} slides
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addSongToService(song);
                    }}
                    title="Add to Current Service Playlist"
                    className="p-1.5 rounded bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 text-xs font-bold transition flex items-center gap-1"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Song Editor & Slide Preview */}
          <div className="flex-1 flex flex-col p-6 overflow-y-auto">
            {editingSong ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs text-gray-400 block mb-1 font-semibold">Song Title:</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. You Have Captured My Heart"
                      className="w-full bg-[#11151e] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1 font-semibold">Author / Artist:</label>
                    <input
                      type="text"
                      value={formAuthor}
                      onChange={(e) => setFormAuthor(e.target.value)}
                      placeholder="e.g. Dunsin Oyekan"
                      className="w-full bg-[#11151e] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-gray-400 font-semibold">
                      Song Lyrics (Separate slides with a blank line):
                    </label>
                    <span className="text-[11px] text-gray-400 font-mono">
                      {formRawLyrics.split(/\n\s*\n/).filter(Boolean).length} slides detected
                    </span>
                  </div>
                  <textarea
                    rows={10}
                    value={formRawLyrics}
                    onChange={(e) => setFormRawLyrics(e.target.value)}
                    placeholder="[VERSE 1]&#10;My life is Yours...&#10;&#10;[CHORUS]&#10;You have captured my heart..."
                    className="w-full bg-[#11151e] border border-[#2b354f] rounded-lg p-3 text-xs font-mono text-gray-200 leading-relaxed outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#21283b]">
                  <div className="flex gap-2">
                    <button
                      onClick={() => addSongToService(editingSong)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>Add to Service Playlist</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingSong(null)}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveSong}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save Song</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                <Music className="w-12 h-12 mb-2 stroke-1" />
                <p className="text-sm">Select a song from the list to edit, or click "Add New Song"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
