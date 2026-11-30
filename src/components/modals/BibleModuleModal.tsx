import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { BookOpen, Search, Send, Plus, X, ArrowRight } from 'lucide-react';
import { PresentationItem } from '../../types';

export const BibleModuleModal: React.FC = () => {
  const { isBibleModalOpen, setBibleModalOpen, addItemToPlaylist } = useContentStore();
  const { setPreview, goLive } = usePresentationStore();

  const [translation, setTranslation] = useState<'KJV' | 'AMH'>('KJV');
  const [selectedBook, setSelectedBook] = useState('John');
  const [selectedChapter, setSelectedChapter] = useState(3);
  const [searchQuery, setSearchQuery] = useState('');

  // Sample Bible Database verses
  const sampleVerses = [
    { id: 1, trans: 'KJV', book: 'John', ch: 3, v: 16, text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
    { id: 2, trans: 'KJV', book: 'John', ch: 3, v: 17, text: 'For God sent not his Son into the world to condemn the world; but that the world through him might be saved.' },
    { id: 3, trans: 'KJV', book: 'Psalms', ch: 23, v: 1, text: 'The Lord is my shepherd; I shall not want.' },
    { id: 4, trans: 'KJV', book: 'Psalms', ch: 23, v: 2, text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.' },
    { id: 5, trans: 'KJV', book: 'Romans', ch: 8, v: 28, text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.' },
    { id: 6, trans: 'AMH', book: 'ዮሐንስ', ch: 3, v: 16, text: 'በእርሱ የሚያምን ሁሉ የዘላለም ሕይወት እንዲኖረው እንጂ እንዳይጠፋ እግዚአብሔር አንድያ ልጁን እስኪሰጥ ድረስ ዓለሙን እንዲሁ ወዶአልና።' },
    { id: 7, trans: 'AMH', book: 'መዝሙረ ዳዊት', ch: 23, v: 1, text: 'እግዚአብሔር እረኛዬ ነው፥ የሚያሳጣኝም የለም።' },
    { id: 8, trans: 'AMH', book: 'መዝሙረ ዳዊት', ch: 23, v: 2, text: 'በለመለመ መስክ ያሳድረኛል፤ በዕረፍት ውኃ ዘንድ ይመራኛል።' }
  ];

  if (!isBibleModalOpen) return null;

  const currentVerses = sampleVerses.filter(
    (v) =>
      v.trans === translation &&
      (searchQuery
        ? v.text.toLowerCase().includes(searchQuery.toLowerCase()) || v.book.toLowerCase().includes(searchQuery.toLowerCase())
        : (v.book.toLowerCase() === selectedBook.toLowerCase() && v.ch === selectedChapter))
  );

  const createScriptureItem = (verse: typeof sampleVerses[0]): PresentationItem => {
    const title = `${verse.book} ${verse.ch}:${verse.v} (${verse.trans})`;
    return {
      id: 'bible_' + Date.now(),
      type: 'bible',
      title: title,
      slides: [
        {
          id: 'b_sl_' + Date.now(),
          sectionTag: 'SCRIPTURE',
          text: verse.text,
          reference: title
        }
      ]
    };
  };

  const handleProjectDirect = (verse: typeof sampleVerses[0]) => {
    const item = createScriptureItem(verse);
    addItemToPlaylist(item);
    goLive(item, 0);
    setBibleModalOpen(false);
  };

  const handleAddToService = (verse: typeof sampleVerses[0]) => {
    const item = createScriptureItem(verse);
    addItemToPlaylist(item);
    setPreview(item, 0);
    setBibleModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-4xl h-[600px] flex flex-col shadow-2xl overflow-hidden text-white select-text">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base">Bible Scripture Presentation</h2>
          </div>
          <button onClick={() => setBibleModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-[#21283b] bg-[#121622] text-xs">
          <div className="flex items-center gap-2 bg-[#1b2233] px-3 py-1.5 rounded-lg border border-[#2b354f]">
            <span className="text-gray-400">Translation:</span>
            <select
              value={translation}
              onChange={(e) => {
                const t = e.target.value as any;
                setTranslation(t);
                setSelectedBook(t === 'AMH' ? 'ዮሐንስ' : 'John');
              }}
              className="bg-transparent font-bold text-white outline-none cursor-pointer"
            >
              <option value="KJV" className="bg-[#1b2233]">King James Version (KJV)</option>
              <option value="AMH" className="bg-[#1b2233]">አማርኛ 1954 (Amharic Bible)</option>
            </select>
          </div>

          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2" />
            <input
              type="text"
              placeholder="Quick search verse or phrase (e.g. John 3:16, shepherd, እግዚአብሔር)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1b2233] border border-[#2b354f] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Verse Browser Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#0d1017]">
          {currentVerses.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <BookOpen className="w-12 h-12 mb-2 stroke-1" />
              <p className="text-sm">No scripture verses found for that search. Try another passage.</p>
            </div>
          ) : (
            currentVerses.map((v) => (
              <div
                key={v.id}
                className="p-4 rounded-xl bg-[#151a26] border border-[#262f44] hover:border-amber-400/50 transition group flex flex-col justify-between gap-3 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-amber-400 text-sm tracking-wide">
                      {v.book} {v.ch}:{v.v} ({v.trans})
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">
                      {v.trans === 'AMH' ? 'Ethiopic Scripture' : 'Holy Bible'}
                    </span>
                  </div>
                  <p className="text-base font-medium text-gray-100 leading-relaxed font-sans">
                    "{v.text}"
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#202738]">
                  <button
                    onClick={() => handleAddToService(v)}
                    className="px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#2d3852] text-xs font-semibold flex items-center gap-1.5 transition text-gray-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Service Playlist</span>
                  </button>
                  <button
                    onClick={() => handleProjectDirect(v)}
                    className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-xs font-bold flex items-center gap-1.5 transition text-white shadow-md shadow-amber-600/30"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Project Now (Go Live)</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
