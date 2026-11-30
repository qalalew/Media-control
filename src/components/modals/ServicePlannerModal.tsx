import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import {
  Calendar,
  Trash2,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  X,
  Play,
  Plus,
  BookOpen,
  Music,
  FileText,
  Bell,
  HeartHandshake,
  HelpCircle,
  Sparkles,
  GripVertical,
  Check,
  RefreshCw
} from 'lucide-react';
import { PresentationItem, Slide } from '../../types';

export const ServicePlannerModal: React.FC = () => {
  const {
    isPlannerModalOpen,
    setPlannerModalOpen,
    playlist,
    removeItemFromPlaylist,
    reorderPlaylist,
    setPlaylist,
    addItemToPlaylist,
    clearPlaylist,
    setActiveItem
  } = useContentStore();

  const { setPreview } = usePresentationStore();

  // Service details state
  const [planTitle, setPlanTitle] = useState('Sunday Morning Worship Service');
  const [planDate, setPlanDate] = useState(new Date().toISOString().slice(0, 10));

  // Sub-modal / Drawer state for adding new items
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'song' | 'scripture' | 'sermon' | 'liturgy' | 'help'>('none');

  // Drag and drop state for playlist items
  const [draggedItemIdx, setDraggedItemIdx] = useState<number | null>(null);
  const [dragOverItemIdx, setDragOverItemIdx] = useState<number | null>(null);

  // Form states for adding items inline
  // 1. Song Form
  const [songTitle, setSongTitle] = useState('');
  const [songAuthor, setSongAuthor] = useState('');
  const [songLyrics, setSongLyrics] = useState('');

  // 2. Scripture Form
  const [bibleBook, setBibleBook] = useState('John');
  const [bibleChapter, setBibleChapter] = useState('3');
  const [bibleVerse, setBibleVerse] = useState('16');
  const [bibleText, setBibleText] = useState('For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.');

  // 3. Sermon Form
  const [sermonTitle, setSermonTitle] = useState('');
  const [sermonPreacher, setSermonPreacher] = useState('');
  const [sermonPoints, setSermonPoints] = useState('');

  if (!isPlannerModalOpen) return null;

  // Export Plan to JSON
  const exportServicePlan = () => {
    const exportData = {
      meta: {
        title: planTitle,
        date: planDate,
        exportedAt: new Date().toISOString(),
        version: '1.0'
      },
      items: playlist
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `agape_plan_${planDate.replace(/-/g, '')}_${planTitle.replace(/\s+/g, '_').toLowerCase()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Plan from JSON
  const importServicePlan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setPlaylist(imported);
          if (imported.length > 0) {
            setActiveItem(imported[0].id);
            setPreview(imported[0], 0);
          }
          alert(`Successfully imported service plan with ${imported.length} items!`);
        } else if (imported && Array.isArray(imported.items)) {
          if (imported.meta?.title) setPlanTitle(imported.meta.title);
          if (imported.meta?.date) setPlanDate(imported.meta.date);
          setPlaylist(imported.items);
          if (imported.items.length > 0) {
            setActiveItem(imported.items[0].id);
            setPreview(imported.items[0], 0);
          }
          alert(`Successfully imported service plan "${imported.meta?.title || 'Order of Worship'}" with ${imported.items.length} items!`);
        } else {
          alert('Invalid file format. Please upload a valid Agape Media Control JSON service plan.');
        }
      } catch (err) {
        alert('Failed to parse service plan file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Template Builders
  const applySundayTemplate = () => {
    if (playlist.length > 0 && !window.confirm('Replace current service plan with the Full Sunday Service template?')) {
      return;
    }

    const templateItems: PresentationItem[] = [
      {
        id: 'tmpl_welcome',
        type: 'liturgy',
        title: 'Welcome & Call to Worship',
        category: 'Opening',
        slides: [
          {
            id: 'tw_1',
            sectionTag: 'WELCOME',
            text: 'Welcome to Agape International Church\nWe are glad you are here with us today!'
          },
          {
            id: 'tw_2',
            sectionTag: 'CALL TO WORSHIP',
            text: 'Psalm 100:1-2\nMake a joyful noise unto the Lord, all ye lands.\nServe the Lord with gladness: come before his presence with singing.'
          }
        ]
      },
      {
        id: 'tmpl_worship_1',
        type: 'song',
        title: 'You Have Captured My Heart',
        author: 'Dunsin Oyekan',
        category: 'Worship',
        slides: [
          { id: 's1', sectionTag: 'SOLO', text: 'You have captured my heart\nconsumed my heart' },
          { id: 's2', sectionTag: 'CHORUS', text: 'With your love\nWith your love' },
          { id: 's3', sectionTag: 'VERSE 1', text: '(Repeat 2x)\nMy heart is for you' },
          { id: 's4', sectionTag: 'VERSE 2', text: 'All\nAll to Jesus I surrender' },
          { id: 's5', sectionTag: 'CHORUS', text: 'You have captured my heart\nconsumed my heart' },
          { id: 's6', sectionTag: 'CHORUS UP NEXT', text: 'With your love\nJesus, your love' }
        ]
      },
      {
        id: 'tmpl_worship_2',
        type: 'song',
        title: 'እግዚአብሔር መልካም ነው (God is Good)',
        author: 'Worship Team',
        category: 'Praise',
        slides: [
          { id: 'sa1', sectionTag: 'VERSE 1', text: 'እግዚአብሔር መልካም ነው\nምህረቱ ለዘላለም ነው\nእግዚአብሔር መልካም ነው' },
          { id: 'sa2', sectionTag: 'CHORUS', text: 'ሃሌ ሉያ ለእግዚአብሔር\nሃሌ ሉያ ለዘላለም\nስሙ የተመሰገነ ይሁን' },
          { id: 'sa3', sectionTag: 'VERSE 2', text: 'በህይወቴ ሙሉ ያደረገውን\nቸርነቱን አስባለሁ\nአመሰግነዋለሁ' }
        ]
      },
      {
        id: 'tmpl_scripture',
        type: 'bible',
        title: 'John 3:16 (Scripture Reading)',
        author: 'KJV Bible',
        category: 'Word',
        slides: [
          {
            id: 'sb1',
            sectionTag: 'SCRIPTURE',
            text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
            reference: 'John 3:16'
          }
        ]
      },
      {
        id: 'tmpl_sermon',
        type: 'sermon',
        title: 'Walking in Divine Grace',
        author: 'Pastor Samuel',
        category: 'Sermon',
        slides: [
          {
            id: 'sm1',
            sectionTag: 'TITLE',
            text: 'Walking in Divine Grace\nPastor Samuel | Sunday Worship'
          },
          {
            id: 'sm2',
            sectionTag: 'POINT 1',
            text: 'Point 1: Grace is Unmerited Favor\nRomans 8:28 - Everything works for good according to His purpose'
          },
          {
            id: 'sm3',
            sectionTag: 'POINT 2',
            text: 'Point 2: Trusting Through the Storm\nPhilippians 4:13 - I can do all things through Christ who strengthens me'
          },
          {
            id: 'sm4',
            sectionTag: 'CLOSING',
            text: 'Closing Declaration:\nWe walk by faith, not by sight. Amen.'
          }
        ]
      },
      {
        id: 'tmpl_offering',
        type: 'liturgy',
        title: 'Tithes & Offering',
        category: 'Offering',
        slides: [
          {
            id: 'of1',
            sectionTag: 'OFFERING',
            text: 'Honor the Lord with your substance,\nand with the firstfruits of all thine increase.\nProverbs 3:9'
          }
        ]
      },
      {
        id: 'tmpl_announcements',
        type: 'announcement',
        title: 'Church Announcements & Events',
        category: 'Notices',
        slides: [
          {
            id: 'an1',
            sectionTag: 'ANNOUNCEMENTS',
            text: 'Midweek Prayer & Bible Study\nEvery Wednesday at 6:30 PM in the Sanctuary'
          },
          {
            id: 'an2',
            sectionTag: 'BENEDICTION',
            text: 'May the grace of our Lord Jesus Christ,\nthe love of God, and the fellowship of the Holy Spirit\nbe with us all now and forevermore. Amen.'
          }
        ]
      }
    ];

    setPlaylist(templateItems);
    setActiveItem(templateItems[0].id);
    setPreview(templateItems[0], 0);
  };

  // Add Custom Liturgy Item (Offering, Welcome, etc.)
  const addLiturgyItem = (type: 'welcome' | 'prayer' | 'offering' | 'benediction') => {
    let newItem: PresentationItem;
    if (type === 'welcome') {
      newItem = {
        id: 'lit_' + Date.now(),
        type: 'liturgy',
        title: 'Welcome & Call to Worship',
        category: 'Opening',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'WELCOME',
            text: 'Welcome to worship! We are glad you are here.'
          }
        ]
      };
    } else if (type === 'prayer') {
      newItem = {
        id: 'lit_' + Date.now(),
        type: 'liturgy',
        title: 'Pastoral & Intercessory Prayer',
        category: 'Prayer',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'PRAYER',
            text: 'The Lord is near to all who call upon Him in truth.\nPsalm 145:18'
          }
        ]
      };
    } else if (type === 'offering') {
      newItem = {
        id: 'lit_' + Date.now(),
        type: 'liturgy',
        title: 'Tithes & Free-Will Offering',
        category: 'Giving',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'OFFERING',
            text: 'Bring all the tithes into the storehouse...\nand prove me now herewith, saith the Lord of hosts.\nMalachi 3:10'
          }
        ]
      };
    } else {
      newItem = {
        id: 'lit_' + Date.now(),
        type: 'liturgy',
        title: 'Benediction & Pastoral Blessing',
        category: 'Closing',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'BENEDICTION',
            text: 'The Lord bless thee, and keep thee:\nThe Lord make his face shine upon thee.\nNumbers 6:24-25'
          }
        ]
      };
    }

    addItemToPlaylist(newItem);
    setActiveDrawer('none');
  };

  // Handle Add Song Inline
  const handleAddSong = () => {
    if (!songTitle.trim()) {
      alert('Please enter a song title');
      return;
    }
    const lines = songLyrics.trim().split(/\n\s*\n/);
    const parsedSlides: Slide[] = lines.filter(Boolean).map((block, idx) => ({
      id: 'sl_' + Date.now() + '_' + idx,
      sectionTag: idx === 0 ? 'VERSE 1' : idx === 1 ? 'CHORUS' : `VERSE ${idx}`,
      text: block.trim()
    }));

    const songItem: PresentationItem = {
      id: 'song_' + Date.now(),
      type: 'song',
      title: songTitle.trim(),
      author: songAuthor.trim() || undefined,
      category: 'Worship',
      slides: parsedSlides.length > 0 ? parsedSlides : [{ id: 's1', sectionTag: 'VERSE 1', text: songTitle.trim() }]
    };

    addItemToPlaylist(songItem);
    setSongTitle('');
    setSongAuthor('');
    setSongLyrics('');
    setActiveDrawer('none');
  };

  // Handle Add Scripture Inline
  const handleAddScripture = () => {
    if (!bibleText.trim()) {
      alert('Please enter scripture text');
      return;
    }
    const scriptureItem: PresentationItem = {
      id: 'bible_' + Date.now(),
      type: 'bible',
      title: `${bibleBook} ${bibleChapter}:${bibleVerse}`,
      author: 'Holy Scripture',
      category: 'Bible',
      slides: [
        {
          id: 'sl_' + Date.now(),
          sectionTag: 'SCRIPTURE',
          text: bibleText.trim(),
          reference: `${bibleBook} ${bibleChapter}:${bibleVerse}`
        }
      ]
    };
    addItemToPlaylist(scriptureItem);
    setActiveDrawer('none');
  };

  // Handle Add Sermon Inline
  const handleAddSermon = () => {
    if (!sermonTitle.trim()) {
      alert('Please enter a sermon title');
      return;
    }
    const pointLines = sermonPoints.trim().split('\n').filter(Boolean);
    const slides: Slide[] = [
      {
        id: 's_title',
        sectionTag: 'SERMON TITLE',
        text: `${sermonTitle.trim()}${sermonPreacher.trim() ? `\n${sermonPreacher.trim()}` : ''}`
      },
      ...pointLines.map((p, idx) => ({
        id: 's_pt_' + idx,
        sectionTag: `POINT ${idx + 1}`,
        text: p.trim()
      }))
    ];

    const sermonItem: PresentationItem = {
      id: 'sermon_' + Date.now(),
      type: 'sermon',
      title: sermonTitle.trim(),
      author: sermonPreacher.trim() || undefined,
      category: 'Sermon',
      slides
    };
    addItemToPlaylist(sermonItem);
    setSermonTitle('');
    setSermonPreacher('');
    setSermonPoints('');
    setActiveDrawer('none');
  };

  // Drag and drop handlers for service playlist
  const handleItemDragStart = (e: React.DragEvent, index: number) => {
    setDraggedItemIdx(index);
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleItemDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverItemIdx !== index) {
      setDragOverItemIdx(index);
    }
  };

  const handleItemDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedItemIdx !== null && draggedItemIdx !== targetIndex) {
      reorderPlaylist(draggedItemIdx, targetIndex);
    }
    setDraggedItemIdx(null);
    setDragOverItemIdx(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#121622] border border-[#262f47] rounded-xl w-full max-w-4xl h-[650px] flex flex-col shadow-2xl overflow-hidden text-white animate-fade-in select-text">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#21283b] bg-[#0e121a]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  className="font-bold text-base bg-transparent border-b border-transparent hover:border-gray-500 focus:border-indigo-400 focus:outline-none text-white px-1"
                  placeholder="Service Plan Name..."
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                <input
                  type="date"
                  value={planDate}
                  onChange={(e) => setPlanDate(e.target.value)}
                  className="bg-transparent text-gray-400 text-xs outline-none cursor-pointer"
                />
                <span>•</span>
                <span>{playlist.length} items in order of worship</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveDrawer(activeDrawer === 'help' ? 'none' : 'help')}
              className={`p-1.5 rounded-lg border transition flex items-center gap-1 text-xs ${
                activeDrawer === 'help'
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                  : 'bg-[#1c2233] hover:bg-[#252e45] text-gray-300 border-[#2b354f]'
              }`}
              title="How Importing & Plans Work"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">How Importing Works</span>
            </button>
            <button
              onClick={() => setPlannerModalOpen(false)}
              className="text-gray-400 hover:text-white transition p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar & Fast Item Creators */}
        <div className="flex flex-wrap items-center justify-between px-6 py-2.5 border-b border-[#21283b] bg-[#141824] gap-2 text-xs">
          {/* Quick Add Buttons right in the Planner */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-gray-400 font-semibold mr-1 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>Add to Plan:</span>
            </span>

            <button
              onClick={() => setActiveDrawer(activeDrawer === 'song' ? 'none' : 'song')}
              className={`px-2.5 py-1.5 rounded-md font-semibold border flex items-center gap-1.5 transition ${
                activeDrawer === 'song'
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-[#1c2233] hover:bg-[#252e45] text-indigo-300 border-[#2c364e]'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Song</span>
            </button>

            <button
              onClick={() => setActiveDrawer(activeDrawer === 'scripture' ? 'none' : 'scripture')}
              className={`px-2.5 py-1.5 rounded-md font-semibold border flex items-center gap-1.5 transition ${
                activeDrawer === 'scripture'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-[#1c2233] hover:bg-[#252e45] text-emerald-300 border-[#2c364e]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Scripture</span>
            </button>

            <button
              onClick={() => setActiveDrawer(activeDrawer === 'sermon' ? 'none' : 'sermon')}
              className={`px-2.5 py-1.5 rounded-md font-semibold border flex items-center gap-1.5 transition ${
                activeDrawer === 'sermon'
                  ? 'bg-purple-600 text-white border-purple-500'
                  : 'bg-[#1c2233] hover:bg-[#252e45] text-purple-300 border-[#2c364e]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Sermon</span>
            </button>

            <button
              onClick={() => setActiveDrawer(activeDrawer === 'liturgy' ? 'none' : 'liturgy')}
              className={`px-2.5 py-1.5 rounded-md font-semibold border flex items-center gap-1.5 transition ${
                activeDrawer === 'liturgy'
                  ? 'bg-amber-600 text-white border-amber-500'
                  : 'bg-[#1c2233] hover:bg-[#252e45] text-amber-300 border-[#2c364e]'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Liturgy / Offering</span>
            </button>
          </div>

          {/* Preset Template & Import/Export Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={applySundayTemplate}
              className="px-2.5 py-1.5 rounded-md bg-[#1f273b] hover:bg-[#29344f] border border-[#313e5e] text-amber-300 font-semibold flex items-center gap-1 transition"
              title="One-click full Sunday Service Order (Songs, Scripture, Sermon, Offering, Announcements)"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sunday Template</span>
            </button>

            <button
              onClick={exportServicePlan}
              className="px-2.5 py-1.5 rounded-md bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1 transition"
              title="Save this plan to a .json file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <label className="px-2.5 py-1.5 rounded-md bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1 transition cursor-pointer" title="Load an existing .json service plan">
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
              <input type="file" accept=".json" onChange={importServicePlan} className="hidden" />
            </label>

            {playlist.length > 0 && (
              <button
                onClick={() => {
                  if (window.confirm('Clear all items from this service plan?')) {
                    clearPlaylist();
                  }
                }}
                className="p-1.5 rounded-md hover:bg-red-500/20 text-red-400 border border-transparent hover:border-red-500/30 transition"
                title="Clear service plan"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-Drawers for adding items inline */}
        {activeDrawer === 'song' && (
          <div className="p-4 bg-[#151a27] border-b border-[#21283b] animate-slide-up text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                <Music className="w-4 h-4" />
                <span>Add Worship Song to Plan</span>
              </span>
              <button onClick={() => setActiveDrawer('none')} className="text-gray-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Song Title (e.g. Great Are You Lord)..."
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-400"
              />
              <input
                type="text"
                placeholder="Author / Artist (e.g. Sinach, Dunsin Oyekan)..."
                value={songAuthor}
                onChange={(e) => setSongAuthor(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Paste song lyrics here (leave an empty line between verses to split into slides)..."
              value={songLyrics}
              onChange={(e) => setSongLyrics(e.target.value)}
              className="w-full bg-[#10141f] border border-[#2b354f] rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-400 resize-none font-sans"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setActiveDrawer('none')} className="px-3 py-1 rounded bg-[#202738] text-gray-300">
                Cancel
              </button>
              <button onClick={handleAddSong} className="px-4 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                Add Song to Service
              </button>
            </div>
          </div>
        )}

        {activeDrawer === 'scripture' && (
          <div className="p-4 bg-[#151a27] border-b border-[#21283b] animate-slide-up text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                <span>Add Scripture Reading to Plan</span>
              </span>
              <button onClick={() => setActiveDrawer('none')} className="text-gray-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Book (e.g. Romans, John, Psalms)..."
                value={bibleBook}
                onChange={(e) => setBibleBook(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-emerald-400"
              />
              <input
                type="text"
                placeholder="Chapter (e.g. 8)..."
                value={bibleChapter}
                onChange={(e) => setBibleChapter(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-emerald-400"
              />
              <input
                type="text"
                placeholder="Verse(s) (e.g. 28 or 1-5)..."
                value={bibleVerse}
                onChange={(e) => setBibleVerse(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-emerald-400"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Scripture passage text..."
              value={bibleText}
              onChange={(e) => setBibleText(e.target.value)}
              className="w-full bg-[#10141f] border border-[#2b354f] rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-400 resize-none font-sans"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setActiveDrawer('none')} className="px-3 py-1 rounded bg-[#202738] text-gray-300">
                Cancel
              </button>
              <button onClick={handleAddScripture} className="px-4 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                Add Scripture to Service
              </button>
            </div>
          </div>
        )}

        {activeDrawer === 'sermon' && (
          <div className="p-4 bg-[#151a27] border-b border-[#21283b] animate-slide-up text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>Add Sermon & Preaching Outline</span>
              </span>
              <button onClick={() => setActiveDrawer('none')} className="text-gray-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Sermon Title (e.g. Living in Victory)..."
                value={sermonTitle}
                onChange={(e) => setSermonTitle(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-purple-400"
              />
              <input
                type="text"
                placeholder="Preacher Name (e.g. Pastor Samuel)..."
                value={sermonPreacher}
                onChange={(e) => setSermonPreacher(e.target.value)}
                className="bg-[#10141f] border border-[#2b354f] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-purple-400"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Outline Points (one per line, e.g. Point 1: Faith Over Fear)..."
              value={sermonPoints}
              onChange={(e) => setSermonPoints(e.target.value)}
              className="w-full bg-[#10141f] border border-[#2b354f] rounded-lg p-2.5 text-white focus:outline-none focus:border-purple-400 resize-none font-sans"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setActiveDrawer('none')} className="px-3 py-1 rounded bg-[#202738] text-gray-300">
                Cancel
              </button>
              <button onClick={handleAddSermon} className="px-4 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold">
                Add Sermon to Service
              </button>
            </div>
          </div>
        )}

        {activeDrawer === 'liturgy' && (
          <div className="p-4 bg-[#151a27] border-b border-[#21283b] animate-slide-up text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" />
                <span>Add Liturgical Service Segment</span>
              </span>
              <button onClick={() => setActiveDrawer('none')} className="text-gray-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => addLiturgyItem('welcome')}
                className="p-3 rounded-lg bg-[#10141f] hover:bg-[#1c2233] border border-[#2b354f] text-left transition group"
              >
                <div className="font-bold text-white group-hover:text-amber-300">Call to Worship</div>
                <div className="text-[11px] text-gray-400 mt-1">Welcome slide & opening verse</div>
              </button>

              <button
                onClick={() => addLiturgyItem('prayer')}
                className="p-3 rounded-lg bg-[#10141f] hover:bg-[#1c2233] border border-[#2b354f] text-left transition group"
              >
                <div className="font-bold text-white group-hover:text-amber-300">Pastoral Prayer</div>
                <div className="text-[11px] text-gray-400 mt-1">Intercession & reverence</div>
              </button>

              <button
                onClick={() => addLiturgyItem('offering')}
                className="p-3 rounded-lg bg-[#10141f] hover:bg-[#1c2233] border border-[#2b354f] text-left transition group"
              >
                <div className="font-bold text-white group-hover:text-amber-300">Tithes & Offering</div>
                <div className="text-[11px] text-gray-400 mt-1">Giving scripture slide</div>
              </button>

              <button
                onClick={() => addLiturgyItem('benediction')}
                className="p-3 rounded-lg bg-[#10141f] hover:bg-[#1c2233] border border-[#2b354f] text-left transition group"
              >
                <div className="font-bold text-white group-hover:text-amber-300">Benediction</div>
                <div className="text-[11px] text-gray-400 mt-1">Closing blessing & dismissal</div>
              </button>
            </div>
          </div>
        )}

        {/* How Importing Works Educational Panel */}
        {activeDrawer === 'help' && (
          <div className="p-5 bg-[#161c28] border-b border-[#21283b] animate-slide-up text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300 text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                <span>How Service Plan Importing & Exporting Works</span>
              </span>
              <button onClick={() => setActiveDrawer('none')} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-gray-300 leading-relaxed">
              <div className="p-3 rounded-lg bg-[#0e121a] border border-[#263147]">
                <div className="font-bold text-white mb-1 flex items-center gap-1.5 text-indigo-300">
                  <Download className="w-3.5 h-3.5" />
                  <span>1. Standard JSON Format</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Agape plans export into clean, human-readable <span className="font-mono text-gray-200">.json</span> files containing every song, verse, scripture reference, sermon outline, and slide text.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#0e121a] border border-[#263147]">
                <div className="font-bold text-white mb-1 flex items-center gap-1.5 text-emerald-300">
                  <Upload className="w-3.5 h-3.5" />
                  <span>2. Cross-Device Workflow</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Worship leaders or pastors can prepare the entire service on a home laptop during the week, export the file to a USB drive or Telegram/email, and import it on the sanctuary projection computer on Sunday in one second.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#0e121a] border border-[#263147]">
                <div className="font-bold text-white mb-1 flex items-center gap-1.5 text-amber-300">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>3. Instant Studio Loading</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Importing instantly replaces or populates the live playlist without requiring an internet connection. The first item is automatically primed in the studio PREVIEW monitor.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Service Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-2.5 bg-[#0e121a]">
          {playlist.length === 0 ? (
            <div className="text-center py-16 text-gray-500 text-xs flex flex-col items-center justify-center gap-3">
              <Calendar className="w-10 h-10 text-gray-600 stroke-[1.5]" />
              <div className="font-semibold text-gray-400">This service plan is currently empty.</div>
              <p className="max-w-md text-gray-500">
                Click <span className="text-amber-400 font-bold">"Sunday Template"</span> above for an instant complete order of worship, or use the <span className="text-indigo-400 font-bold">+ Song</span>, <span className="text-emerald-400 font-bold">+ Scripture</span>, and <span className="text-purple-400 font-bold">+ Sermon</span> buttons to build your service.
              </p>
              <button
                onClick={applySundayTemplate}
                className="mt-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Apply Sunday Worship Order</span>
              </button>
            </div>
          ) : (
            playlist.map((item, idx) => {
              const isBeingDragged = draggedItemIdx === idx;
              const isTargeted = dragOverItemIdx === idx && draggedItemIdx !== idx;

              const typeColor =
                item.type === 'song'
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                  : item.type === 'bible'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : item.type === 'sermon'
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : item.type === 'announcement'
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30';

              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleItemDragStart(e, idx)}
                  onDragOver={(e) => handleItemDragOver(e, idx)}
                  onDrop={(e) => handleItemDrop(e, idx)}
                  onDragEnd={() => {
                    setDraggedItemIdx(null);
                    setDragOverItemIdx(null);
                  }}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition group cursor-grab active:cursor-grabbing ${
                    isBeingDragged
                      ? 'opacity-40 scale-95 border-dashed border-amber-400 bg-[#161a24]'
                      : isTargeted
                      ? 'ring-2 ring-amber-400 scale-[1.01] border-amber-400 bg-[#1a2338]'
                      : 'bg-[#151b27] hover:bg-[#1a2130] border-[#252f45]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <GripVertical className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" />

                    <span className="w-7 h-7 rounded-lg bg-[#202738] flex items-center justify-center text-xs font-black text-gray-300 font-mono">
                      #{idx + 1}
                    </span>

                    <div>
                      <div className="font-bold text-sm text-white flex items-center gap-2">
                        <span>{item.title}</span>
                        <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${typeColor}`}>
                          {item.type}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {item.slides.length} slides {item.author ? `• ${item.author}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Load to Preview button */}
                    <button
                      onClick={() => {
                        setActiveItem(item.id);
                        setPreview(item, 0);
                        setPlannerModalOpen(false);
                      }}
                      title="Load this item into the Studio Preview monitor"
                      className="px-2.5 py-1.5 rounded-lg bg-[#1c2436] hover:bg-emerald-600 text-emerald-400 hover:text-white font-bold text-xs flex items-center gap-1 transition border border-[#2b354f] hover:border-emerald-500 shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Load into Studio</span>
                    </button>

                    {/* Move Up / Down controls */}
                    <button
                      disabled={idx === 0}
                      onClick={() => reorderPlaylist(idx, idx - 1)}
                      className="p-1.5 rounded-lg hover:bg-[#252e42] text-gray-400 hover:text-white disabled:opacity-20 transition"
                      title="Move item up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      disabled={idx === playlist.length - 1}
                      onClick={() => reorderPlaylist(idx, idx + 1)}
                      className="p-1.5 rounded-lg hover:bg-[#252e42] text-gray-400 hover:text-white disabled:opacity-20 transition"
                      title="Move item down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>

                    {/* Delete item */}
                    <button
                      onClick={() => removeItemFromPlaylist(item.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 ml-1 transition"
                      title="Remove from service plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#21283b] bg-[#0e121a] text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>All plan changes are saved automatically to local offline storage</span>
          </span>
          <button
            onClick={() => setPlannerModalOpen(false)}
            className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-md shadow-indigo-600/20"
          >
            Done Planning
          </button>
        </div>
      </div>
    </div>
  );
};
