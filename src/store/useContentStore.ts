import { create } from 'zustand';
import { PresentationItem, Slide } from '../types';

interface ContentStore {
  // Service Plan Metadata & Playlist items
  planTitle: string;
  planDate: string;
  playlist: PresentationItem[];
  activeItemId: string | null;

  // Selected module in left rail
  activeModule: 'songs' | 'bible' | 'sermon' | 'announcements' | 'media' | 'planner' | 'settings';

  // Modal Dialogs State
  isSongModalOpen: boolean;
  isBibleModalOpen: boolean;
  isSermonModalOpen: boolean;
  isAnnouncementModalOpen: boolean;
  isMediaModalOpen: boolean;
  isPlannerModalOpen: boolean;
  isSettingsModalOpen: boolean;

  // Actions
  setActiveModule: (m: 'songs' | 'bible' | 'sermon' | 'announcements' | 'media' | 'planner' | 'settings') => void;
  setPlanMeta: (title: string, date: string) => void;
  setPlaylist: (items: PresentationItem[]) => void;
  addItemToPlaylist: (item: PresentationItem) => void;
  updateItemInPlaylist: (itemId: string, partial: Partial<PresentationItem>) => void;
  removeItemFromPlaylist: (id: string) => void;
  clearPlaylist: () => void;
  reorderPlaylist: (fromIndex: number, toIndex: number) => void;
  setActiveItem: (id: string) => void;

  // Slide level operations
  reorderSlides: (itemId: string, fromIndex: number, toIndex: number) => void;
  addSlideToItem: (itemId: string, slide: Slide, index?: number) => void;
  deleteSlideFromItem: (itemId: string, slideIndex: number) => void;
  updateSlideInItem: (itemId: string, slideIndex: number, partial: Partial<Slide>) => void;

  // Modals
  setSongModalOpen: (open: boolean) => void;
  setBibleModalOpen: (open: boolean) => void;
  setSermonModalOpen: (open: boolean) => void;
  setAnnouncementModalOpen: (open: boolean) => void;
  setMediaModalOpen: (open: boolean) => void;
  setPlannerModalOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
}

// Sample starter presentation item (matching user screenshot)
export const initialDunsinSong: PresentationItem = {
  id: 'item_dunsin_sample',
  type: 'song',
  title: 'You Have Captured My Heart',
  author: 'Dunsin Oyekan',
  category: 'Worship',
  slides: [
    {
      id: 'sl_1',
      sectionTag: 'SOLO',
      text: 'You have captured my heart\nconsumed my heart'
    },
    {
      id: 'sl_2',
      sectionTag: 'CHORUS',
      text: 'With your love\nWith your love'
    },
    {
      id: 'sl_3',
      sectionTag: 'VERSE 1',
      text: '(Repeat 2x)\nMy heart is for you'
    },
    {
      id: 'sl_4',
      sectionTag: 'VERSE 2',
      text: 'All\nAll to Jesus I surrender'
    },
    {
      id: 'sl_5',
      sectionTag: 'CHORUS',
      text: 'You have captured my heart\nconsumed my heart'
    },
    {
      id: 'sl_6',
      sectionTag: 'CHORUS UP NEXT',
      text: 'With your love\nJesus, your love'
    }
  ]
};

export const useContentStore = create<ContentStore>((set, get) => ({
  planTitle: 'Sunday Morning Worship Service',
  planDate: new Date().toISOString().slice(0, 10),
  playlist: [initialDunsinSong],
  activeItemId: 'item_dunsin_sample',
  activeModule: 'songs',

  isSongModalOpen: false,
  isBibleModalOpen: false,
  isSermonModalOpen: false,
  isAnnouncementModalOpen: false,
  isMediaModalOpen: false,
  isPlannerModalOpen: false,
  isSettingsModalOpen: false,

  setActiveModule: (m) => set({ activeModule: m }),
  setPlanMeta: (planTitle, planDate) => set({ planTitle, planDate }),
  setPlaylist: (items) => set({ playlist: items }),

  addItemToPlaylist: (item) => {
    set((state) => ({
      playlist: [...state.playlist, item],
      activeItemId: item.id
    }));
  },

  updateItemInPlaylist: (itemId, partial) => {
    set((state) => ({
      playlist: state.playlist.map((item) =>
        item.id === itemId ? { ...item, ...partial } : item
      )
    }));
  },

  removeItemFromPlaylist: (id) => {
    set((state) => ({
      playlist: state.playlist.filter((i) => i.id !== id),
      activeItemId: state.activeItemId === id ? (state.playlist[0]?.id || null) : state.activeItemId
    }));
  },

  clearPlaylist: () => {
    set({ playlist: [], activeItemId: null });
  },

  reorderPlaylist: (fromIndex, toIndex) => {
    set((state) => {
      const list = [...state.playlist];
      const [removed] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, removed);
      return { playlist: list };
    });
  },

  setActiveItem: (id) => set({ activeItemId: id }),

  reorderSlides: (itemId, fromIndex, toIndex) => {
    set((state) => {
      const updatedPlaylist = state.playlist.map((item) => {
        if (item.id !== itemId) return item;
        const newSlides = [...item.slides];
        if (fromIndex < 0 || fromIndex >= newSlides.length) return item;
        if (toIndex < 0 || toIndex >= newSlides.length) return item;
        const [moved] = newSlides.splice(fromIndex, 1);
        newSlides.splice(toIndex, 0, moved);
        return { ...item, slides: newSlides };
      });
      return { playlist: updatedPlaylist };
    });
  },

  addSlideToItem: (itemId, slide, index) => {
    set((state) => {
      const updatedPlaylist = state.playlist.map((item) => {
        if (item.id !== itemId) return item;
        const newSlides = [...item.slides];
        if (index !== undefined && index >= 0 && index <= newSlides.length) {
          newSlides.splice(index, 0, slide);
        } else {
          newSlides.push(slide);
        }
        return { ...item, slides: newSlides };
      });
      return { playlist: updatedPlaylist };
    });
  },

  deleteSlideFromItem: (itemId, slideIndex) => {
    set((state) => {
      const updatedPlaylist = state.playlist.map((item) => {
        if (item.id !== itemId) return item;
        const newSlides = item.slides.filter((_, idx) => idx !== slideIndex);
        return { ...item, slides: newSlides };
      });
      return { playlist: updatedPlaylist };
    });
  },

  updateSlideInItem: (itemId, slideIndex, partial) => {
    set((state) => {
      const updatedPlaylist = state.playlist.map((item) => {
        if (item.id !== itemId) return item;
        const newSlides = item.slides.map((s, idx) => {
          if (idx !== slideIndex) return s;
          return { ...s, ...partial };
        });
        return { ...item, slides: newSlides };
      });
      return { playlist: updatedPlaylist };
    });
  },

  setSongModalOpen: (open) => set({ isSongModalOpen: open }),
  setBibleModalOpen: (open) => set({ isBibleModalOpen: open }),
  setSermonModalOpen: (open) => set({ isSermonModalOpen: open }),
  setAnnouncementModalOpen: (open) => set({ isAnnouncementModalOpen: open }),
  setMediaModalOpen: (open) => set({ isMediaModalOpen: open }),
  setPlannerModalOpen: (open) => set({ isPlannerModalOpen: open }),
  setSettingsModalOpen: (open) => set({ isSettingsModalOpen: open })
}));
