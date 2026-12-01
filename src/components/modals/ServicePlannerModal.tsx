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
  HeartHandshake,
  HelpCircle,
  Sparkles,
  GripVertical,
  Check,
  RefreshCw,
  Edit3,
  ChevronDown,
  ChevronUp,
  Copy,
  Layers
} from 'lucide-react';
import { PresentationItem, Slide } from '../../types';

const ITEM_TYPES: { value: PresentationItem['type']; label: string }[] = [
  { value: 'song', label: 'Worship Song' },
  { value: 'bible', label: 'Bible Scripture' },
  { value: 'sermon', label: 'Sermon' },
  { value: 'liturgy', label: 'Liturgy / Offering' },
  { value: 'announcement', label: 'Announcement' },
  { value: 'deck', label: 'Slide Deck' },
  { value: 'media', label: 'Media' }
];

export const ServicePlannerModal: React.FC = () => {
  const {
    isPlannerModalOpen,
    setPlannerModalOpen,
    planTitle,
    planDate,
    setPlanMeta,
    playlist,
    removeItemFromPlaylist,
    reorderPlaylist,
    setPlaylist,
    addItemToPlaylist,
    updateItemInPlaylist,
    addSlideToItem,
    updateSlideInItem,
    deleteSlideFromItem,
    reorderSlides,
    clearPlaylist,
    setActiveItem
  } = useContentStore();

  const { setPreview } = usePresentationStore();

  // Sub-modal / Drawer state for adding new items
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'song' | 'scripture' | 'sermon' | 'liturgy' | 'help'>('none');

  // Expanded items for full inline editing (title, type, author, slides, text, tags)
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [templateNotice, setTemplateNotice] = useState(false);

  // Drag and drop state for playlist items
  const [draggedItemIdx, setDraggedItemIdx] = useState<number | null>(null);
  const [dragOverItemIdx, setDragOverItemIdx] = useState<number | null>(null);

  // Form states for adding items inline
  const [songTitle, setSongTitle] = useState('');
  const [songAuthor, setSongAuthor] = useState('');
  const [songLyrics, setSongLyrics] = useState('');

  const [bibleBook, setBibleBook] = useState('John');
  const [bibleChapter, setBibleChapter] = useState('3');
  const [bibleVerse, setBibleVerse] = useState('16');
  const [bibleText, setBibleText] = useState(
    'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'
  );

  const [sermonTitle, setSermonTitle] = useState('');
  const [sermonPreacher, setSermonPreacher] = useState('');
  const [sermonPoints, setSermonPoints] = useState('');

  if (!isPlannerModalOpen) return null;

  const toggleExpandItem = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const expandAllItems = () => {
    setExpandedIds(playlist.map((i) => i.id));
  };

  const collapseAllItems = () => {
    setExpandedIds([]);
  };

  // Load the entire service plan/template into the Studio
  const handleLoadWholePlanToStudio = () => {
    if (playlist.length === 0) {
      alert('Your service plan is empty. Select a template or add items first.');
      return;
    }
    const firstItem = playlist[0];
    setActiveItem(firstItem.id);
    setPreview(firstItem, 0);
    setPlannerModalOpen(false);
  };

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
    downloadAnchor.setAttribute(
      'download',
      `agape_plan_${planDate.replace(/-/g, '')}_${planTitle.replace(/\s+/g, '_').toLowerCase()}.json`
    );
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
          setPlanMeta(imported.meta?.title || planTitle, imported.meta?.date || planDate);
          setPlaylist(imported.items);
          if (imported.items.length > 0) {
            setActiveItem(imported.items[0].id);
            setPreview(imported.items[0], 0);
          }
          alert(
            `Successfully imported service plan "${imported.meta?.title || 'Order of Worship'}" with ${imported.items.length} items!`
          );
        } else {
          alert('Invalid file format. Please upload a valid Agape Media Control JSON service plan.');
        }
      } catch {
        alert('Failed to parse service plan file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Template Builders
  const applySundayTemplate = () => {
    if (
      playlist.length > 0 &&
      !window.confirm('Replace current service plan with the Full Sunday Service template?')
    ) {
      return;
    }

    const stamp = Date.now();
    const templateItems: PresentationItem[] = [
      {
        id: `tmpl_welcome_${stamp}`,
        type: 'liturgy',
        title: 'Welcome & Call to Worship',
        category: 'Opening',
        slides: [
          {
            id: `tw_1_${stamp}`,
            sectionTag: 'WELCOME',
            text: 'Welcome to Agape International Church\nWe are glad you are here with us today!'
          },
          {
            id: `tw_2_${stamp}`,
            sectionTag: 'CALL TO WORSHIP',
            text: 'Make a joyful noise unto the Lord, all ye lands.\nServe the Lord with gladness: come before his presence with singing.',
            reference: 'Psalm 100:1-2'
          }
        ]
      },
      {
        id: `tmpl_worship_1_${stamp}`,
        type: 'song',
        title: 'You Have Captured My Heart',
        author: 'Dunsin Oyekan',
        category: 'Worship',
        slides: [
          { id: `s1_${stamp}`, sectionTag: 'SOLO', text: 'You have captured my heart\nconsumed my heart' },
          { id: `s2_${stamp}`, sectionTag: 'CHORUS', text: 'With your love\nWith your love' },
          { id: `s3_${stamp}`, sectionTag: 'VERSE 1', text: '(Repeat 2x)\nMy heart is for you' },
          { id: `s4_${stamp}`, sectionTag: 'VERSE 2', text: 'All\nAll to Jesus I surrender' },
          { id: `s5_${stamp}`, sectionTag: 'CHORUS', text: 'You have captured my heart\nconsumed my heart' },
          { id: `s6_${stamp}`, sectionTag: 'CHORUS UP NEXT', text: 'With your love\nJesus, your love' }
        ]
      },
      {
        id: `tmpl_worship_2_${stamp}`,
        type: 'song',
        title: 'እግዚአብሔር መልካም ነው (God is Good)',
        author: 'Worship Team',
        category: 'Praise',
        slides: [
          {
            id: `sa1_${stamp}`,
            sectionTag: 'VERSE 1',
            text: 'እግዚአብሔር መልካም ነው\nምህረቱ ለዘላለም ነው\nእግዚአብሔር መልካም ነው'
          },
          {
            id: `sa2_${stamp}`,
            sectionTag: 'CHORUS',
            text: 'ሃሌ ሉያ ለእግዚአብሔር\nሃሌ ሉያ ለዘላለም\nስሙ የተመሰገነ ይሁን'
          },
          {
            id: `sa3_${stamp}`,
            sectionTag: 'VERSE 2',
            text: 'በህይወቴ ሙሉ ያደረገውን\nቸርነቱን አስባለሁ\nአመሰግነዋለሁ'
          }
        ]
      },
      {
        id: `tmpl_scripture_${stamp}`,
        type: 'bible',
        title: 'John 3:16 (Scripture Reading)',
        author: 'KJV Bible',
        category: 'Word',
        slides: [
          {
            id: `sb1_${stamp}`,
            sectionTag: 'SCRIPTURE',
            text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
            reference: 'John 3:16'
          }
        ]
      },
      {
        id: `tmpl_sermon_${stamp}`,
        type: 'sermon',
        title: 'Walking in Divine Grace',
        author: 'Pastor Samuel',
        category: 'Sermon',
        slides: [
          {
            id: `sm1_${stamp}`,
            sectionTag: 'TITLE',
            text: 'Walking in Divine Grace\nPastor Samuel | Sunday Worship'
          },
          {
            id: `sm2_${stamp}`,
            sectionTag: 'POINT 1',
            text: 'Point 1: Grace is Unmerited Favor\nEverything works for good according to His purpose',
            reference: 'Romans 8:28'
          },
          {
            id: `sm3_${stamp}`,
            sectionTag: 'POINT 2',
            text: 'Point 2: Trusting Through the Storm\nI can do all things through Christ who strengthens me',
            reference: 'Philippians 4:13'
          },
          {
            id: `sm4_${stamp}`,
            sectionTag: 'CLOSING',
            text: 'Closing Declaration:\nWe walk by faith, not by sight. Amen.'
          }
        ]
      },
      {
        id: `tmpl_offering_${stamp}`,
        type: 'liturgy',
        title: 'Tithes & Offering',
        category: 'Offering',
        slides: [
          {
            id: `of1_${stamp}`,
            sectionTag: 'OFFERING',
            text: 'Honor the Lord with your substance,\nand with the firstfruits of all thine increase.',
            reference: 'Proverbs 3:9'
          }
        ]
      },
      {
        id: `tmpl_announcements_${stamp}`,
        type: 'announcement',
        title: 'Church Announcements & Events',
        category: 'Notices',
        slides: [
          {
            id: `an1_${stamp}`,
            sectionTag: 'ANNOUNCEMENTS',
            text: 'Midweek Prayer & Bible Study\nEvery Wednesday at 6:30 PM in the Sanctuary'
          },
          {
            id: `an2_${stamp}`,
            sectionTag: 'BENEDICTION',
            text: 'May the grace of our Lord Jesus Christ,\nthe love of God, and the fellowship of the Holy Spirit\nbe with us all now and forevermore. Amen.'
          }
        ]
      }
    ];

    setPlaylist(templateItems);
    setActiveItem(templateItems[0].id);
    setPreview(templateItems[0], 0);
    // Open the first item for editing right away and display guidance notice
    setExpandedIds([templateItems[0].id]);
    setTemplateNotice(true);
  };

  // Add Custom Liturgy Item
  const addLiturgyItem = (type: 'welcome' | 'prayer' | 'offering' | 'benediction') => {
    const id = 'lit_' + Date.now();
    let newItem: PresentationItem;
    if (type === 'welcome') {
      newItem = {
        id,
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
        id,
        type: 'liturgy',
        title: 'Pastoral & Intercessory Prayer',
        category: 'Prayer',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'PRAYER',
            text: 'The Lord is near to all who call upon Him in truth.',
            reference: 'Psalm 145:18'
          }
        ]
      };
    } else if (type === 'offering') {
      newItem = {
        id,
        type: 'liturgy',
        title: 'Tithes & Free-Will Offering',
        category: 'Giving',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'OFFERING',
            text: 'Bring all the tithes into the storehouse...\nand prove me now herewith, saith the Lord of hosts.',
            reference: 'Malachi 3:10'
          }
        ]
      };
    } else {
      newItem = {
        id,
        type: 'liturgy',
        title: 'Benediction & Pastoral Blessing',
        category: 'Closing',
        slides: [
          {
            id: 'sl_' + Date.now(),
            sectionTag: 'BENEDICTION',
            text: 'The Lord bless thee, and keep thee:\nThe Lord make his face shine upon thee.',
            reference: 'Numbers 6:24-25'
          }
        ]
      };
    }

    addItemToPlaylist(newItem);
    setExpandedIds((prev) => [...prev, newItem.id]);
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
      slides:
        parsedSlides.length > 0
          ? parsedSlides
          : [{ id: 's1_' + Date.now(), sectionTag: 'VERSE 1', text: songTitle.trim() }]
    };

    addItemToPlaylist(songItem);
    setExpandedIds((prev) => [...prev, songItem.id]);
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
    setExpandedIds((prev) => [...prev, scriptureItem.id]);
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
        id: 's_title_' + Date.now(),
        sectionTag: 'SERMON TITLE',
        text: `${sermonTitle.trim()}${sermonPreacher.trim() ? `\n${sermonPreacher.trim()}` : ''}`
      },
      ...pointLines.map((p, idx) => ({
        id: 's_pt_' + Date.now() + '_' + idx,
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
    setExpandedIds((prev) => [...prev, sermonItem.id]);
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
      <div className="bg-[#121622] border border-[#262f47] rounded-xl w-full max-w-5xl h-[680px] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white animate-fade-in select-text">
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
                  onChange={(e) => setPlanMeta(e.target.value, planDate)}
                  className="font-bold text-base bg-transparent border-b border-[#2b354f] hover:border-gray-400 focus:border-indigo-400 focus:outline-none text-white px-1 min-w-[260px]"
                  placeholder="Service Plan Name..."
                />
                <Edit3 className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                <input
                  type="date"
                  value={planDate}
                  onChange={(e) => setPlanMeta(planTitle, e.target.value)}
                  className="bg-transparent text-gray-400 text-xs outline-none cursor-pointer"
                />
                <span>•</span>
                <span>{playlist.length} items in order of worship</span>
                <span>•</span>
                <span>{playlist.reduce((sum, item) => sum + item.slides.length, 0)} total slides</span>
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
              <span>Add:</span>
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
              <span>Liturgy</span>
            </button>
          </div>

          {/* Preset Template, Expand/Collapse & Import/Export Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={applySundayTemplate}
              className="px-2.5 py-1.5 rounded-md bg-[#1f273b] hover:bg-[#29344f] border border-[#313e5e] text-amber-300 font-semibold flex items-center gap-1 transition"
              title="One-click full Sunday Service Order (editable)"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sunday Template</span>
            </button>

            {playlist.length > 0 && (
              <button
                onClick={expandedIds.length === playlist.length ? collapseAllItems : expandAllItems}
                className="px-2.5 py-1.5 rounded-md bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1 transition"
                title="Expand or collapse all items to edit everything at once"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                <span>{expandedIds.length === playlist.length ? 'Collapse All' : 'Edit All'}</span>
              </button>
            )}

            <button
              onClick={exportServicePlan}
              className="px-2.5 py-1.5 rounded-md bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1 transition"
              title="Save this plan to a .json file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <label
              className="px-2.5 py-1.5 rounded-md bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1 transition cursor-pointer"
              title="Load an existing .json service plan"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Import</span>
              <input type="file" accept=".json" onChange={importServicePlan} className="hidden" />
            </label>

            {playlist.length > 0 && (
              <button
                onClick={() => {
                  if (window.confirm('Clear all items from this service plan?')) {
                    clearPlaylist();
                    setExpandedIds([]);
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
              <button
                onClick={handleAddSong}
                className="px-4 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
              >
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
              <button
                onClick={handleAddScripture}
                className="px-4 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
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
              <button
                onClick={handleAddSermon}
                className="px-4 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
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
                  Agape plans export into clean, human-readable{' '}
                  <span className="font-mono text-gray-200">.json</span> files containing every song, verse,
                  scripture reference, sermon outline, and slide text.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#0e121a] border border-[#263147]">
                <div className="font-bold text-white mb-1 flex items-center gap-1.5 text-emerald-300">
                  <Upload className="w-3.5 h-3.5" />
                  <span>2. Cross-Device Workflow</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Worship leaders or pastors can prepare the entire service on a home laptop during the week,
                  export the file to a USB drive or Telegram/email, and import it on the sanctuary projection
                  computer on Sunday in one second.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#0e121a] border border-[#263147]">
                <div className="font-bold text-white mb-1 flex items-center gap-1.5 text-amber-300">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>3. Instant Studio Loading</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Importing instantly loads the entire order of worship into the Studio so you can click through
                  every song, scripture, sermon, and announcement sequentially without internet.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Template Guidance Banner */}
        {templateNotice && (
          <div className="px-6 py-2 bg-amber-500/10 border-b border-amber-500/30 flex items-center justify-between text-xs text-amber-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>
                <strong>Sunday Template loaded!</strong> Click <strong>Edit</strong> on any item below to customize
                titles, authors, lyrics, scriptures, or add/edit slides—then click{' '}
                <strong>Load Whole Plan to Studio</strong>.
              </span>
            </div>
            <button onClick={() => setTemplateNotice(false)} className="text-amber-300 hover:text-white ml-3">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Service Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#0e121a]">
          {playlist.length === 0 ? (
            <div className="text-center py-16 text-gray-500 text-xs flex flex-col items-center justify-center gap-3">
              <Calendar className="w-10 h-10 text-gray-600 stroke-[1.5]" />
              <div className="font-semibold text-gray-400">This service plan is currently empty.</div>
              <p className="max-w-md text-gray-500">
                Click <span className="text-amber-400 font-bold">"Sunday Template"</span> above for an instant
                complete order of worship, or use the <span className="text-indigo-400 font-bold">+ Song</span>,{' '}
                <span className="text-emerald-400 font-bold">+ Scripture</span>, and{' '}
                <span className="text-purple-400 font-bold">+ Sermon</span> buttons to build your service.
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
              const isExpanded = expandedIds.includes(item.id);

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
                  draggable={!isExpanded}
                  onDragStart={(e) => handleItemDragStart(e, idx)}
                  onDragOver={(e) => handleItemDragOver(e, idx)}
                  onDrop={(e) => handleItemDrop(e, idx)}
                  onDragEnd={() => {
                    setDraggedItemIdx(null);
                    setDragOverItemIdx(null);
                  }}
                  className={`rounded-xl border transition group ${
                    isBeingDragged
                      ? 'opacity-40 scale-95 border-dashed border-amber-400 bg-[#161a24]'
                      : isTargeted
                      ? 'ring-2 ring-amber-400 scale-[1.01] border-amber-400 bg-[#1a2338]'
                      : isExpanded
                      ? 'bg-[#141b29] border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                      : 'bg-[#151b27] hover:bg-[#1a2130] border-[#252f45]'
                  }`}
                >
                  {/* Item Row Summary Header */}
                  <div className="flex items-center justify-between p-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={isExpanded ? 'cursor-default text-gray-600' : 'cursor-grab text-gray-500 group-hover:text-gray-300'}
                        title={isExpanded ? 'Collapse item to drag reorder' : 'Drag to reorder'}
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>

                      <span className="w-7 h-7 rounded-lg bg-[#202738] flex items-center justify-center text-xs font-black text-gray-300 font-mono flex-shrink-0">
                        #{idx + 1}
                      </span>

                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white flex items-center gap-2 flex-wrap">
                          <span className="truncate">{item.title || 'Untitled Item'}</span>
                          <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${typeColor}`}>
                            {item.type}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                          {item.slides.length} {item.slides.length === 1 ? 'slide' : 'slides'}
                          {item.author ? ` • ${item.author}` : ''}
                          {item.category ? ` • ${item.category}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {/* Edit Everything Toggle */}
                      <button
                        onClick={() => toggleExpandItem(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1 transition border ${
                          isExpanded
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-[#1c2436] hover:bg-[#27324a] text-amber-300 border-[#2b354f]'
                        }`}
                        title="Edit item details and all slides"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isExpanded ? 'Done' : 'Edit'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      {/* Load Single Item to Preview */}
                      <button
                        onClick={() => {
                          setActiveItem(item.id);
                          setPreview(item, 0);
                          setPlannerModalOpen(false);
                        }}
                        title="Jump straight to this item in the Studio"
                        className="px-2.5 py-1.5 rounded-lg bg-[#1c2436] hover:bg-emerald-600 text-emerald-400 hover:text-white font-bold text-xs flex items-center gap-1 transition border border-[#2b354f] hover:border-emerald-500 shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span className="hidden md:inline">Jump Here</span>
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

                  {/* Expanded Full Inline Editor for Everything in This Item */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-[#242e44] bg-[#0f1420] rounded-b-xl space-y-4 text-xs">
                      {/* Item Metadata Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                            Item Title
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateItemInPlaylist(item.id, { title: e.target.value })}
                            placeholder="Title..."
                            className="w-full bg-[#161d2e] border border-[#2b3650] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                            Type
                          </label>
                          <select
                            value={item.type}
                            onChange={(e) =>
                              updateItemInPlaylist(item.id, {
                                type: e.target.value as PresentationItem['type']
                              })
                            }
                            className="w-full bg-[#161d2e] border border-[#2b3650] rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-indigo-400"
                          >
                            {ITEM_TYPES.map((t) => (
                              <option key={t.value} value={t.value} className="bg-[#161d2e]">
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                            Author / Preacher / Sub
                          </label>
                          <input
                            type="text"
                            value={item.author || ''}
                            onChange={(e) => updateItemInPlaylist(item.id, { author: e.target.value })}
                            placeholder="e.g. Pastor Samuel..."
                            className="w-full bg-[#161d2e] border border-[#2b3650] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-indigo-400"
                          />
                        </div>
                      </div>

                      {/* All Slides Inside This Item */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                            Slides in "{item.title}" ({item.slides.length})
                          </span>
                          <button
                            onClick={() => {
                              const newSlide: Slide = {
                                id: 'sl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                                sectionTag: item.type === 'sermon' ? `POINT ${item.slides.length}` : 'VERSE',
                                text: 'Enter slide text here...'
                              };
                              addSlideToItem(item.id, newSlide);
                            }}
                            className="px-2.5 py-1 rounded-md bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 font-bold flex items-center gap-1 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Slide</span>
                          </button>
                        </div>

                        {item.slides.map((slide, sIdx) => (
                          <div
                            key={slide.id || sIdx}
                            className="p-3 rounded-lg bg-[#151b2a] border border-[#26314a] space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                <span className="font-mono text-[11px] text-gray-400 font-bold">
                                  #{sIdx + 1}
                                </span>
                                <input
                                  type="text"
                                  value={slide.sectionTag}
                                  onChange={(e) =>
                                    updateSlideInItem(item.id, sIdx, {
                                      sectionTag: e.target.value.toUpperCase()
                                    })
                                  }
                                  placeholder="TAG (e.g. CHORUS, VERSE 1)"
                                  className="w-36 bg-[#0e121c] border border-[#2b3650] rounded px-2 py-1 text-[11px] font-bold uppercase text-amber-300 focus:outline-none focus:border-amber-400"
                                />
                                <input
                                  type="text"
                                  value={slide.reference || ''}
                                  onChange={(e) =>
                                    updateSlideInItem(item.id, sIdx, {
                                      reference: e.target.value
                                    })
                                  }
                                  placeholder="Reference (optional, e.g. John 3:16)"
                                  className="flex-1 bg-[#0e121c] border border-[#2b3650] rounded px-2 py-1 text-[11px] text-gray-200 focus:outline-none focus:border-indigo-400"
                                />
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  disabled={sIdx === 0}
                                  onClick={() => reorderSlides(item.id, sIdx, sIdx - 1)}
                                  className="p-1 rounded hover:bg-[#242e47] text-gray-400 hover:text-white disabled:opacity-20"
                                  title="Move slide up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  disabled={sIdx === item.slides.length - 1}
                                  onClick={() => reorderSlides(item.id, sIdx, sIdx + 1)}
                                  className="p-1 rounded hover:bg-[#242e47] text-gray-400 hover:text-white disabled:opacity-20"
                                  title="Move slide down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    const copy: Slide = {
                                      ...slide,
                                      id: 'sl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)
                                    };
                                    addSlideToItem(item.id, copy, sIdx + 1);
                                  }}
                                  className="p-1 rounded hover:bg-[#242e47] text-gray-400 hover:text-white"
                                  title="Duplicate slide"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                {item.slides.length > 1 && (
                                  <button
                                    onClick={() => deleteSlideFromItem(item.id, sIdx)}
                                    className="p-1 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400"
                                    title="Delete slide"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <textarea
                              rows={2}
                              value={slide.text}
                              onChange={(e) =>
                                updateSlideInItem(item.id, sIdx, { text: e.target.value })
                              }
                              placeholder="Slide text (English or Amharic ግዕዝ)..."
                              className="w-full bg-[#0e121c] border border-[#2b3650] rounded-lg p-2 text-xs text-gray-100 focus:outline-none focus:border-indigo-400 font-sans leading-relaxed resize-y"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#21283b] bg-[#0e121a] text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>Every edit updates the service plan instantly</span>
          </span>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setPlannerModalOpen(false)}
              className="px-3.5 py-2 rounded-lg bg-[#1c2233] hover:bg-[#252e45] text-gray-200 font-semibold transition"
            >
              Close
            </button>
            <button
              onClick={handleLoadWholePlanToStudio}
              disabled={playlist.length === 0}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold flex items-center gap-2 transition shadow-lg shadow-emerald-600/25"
            >
              <Layers className="w-4 h-4" />
              <span>Load Whole Plan to Studio</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
