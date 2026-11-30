import { create } from 'zustand';
import { PresentationItem, Slide, PresentationStyle, ScreenOverlay } from '../types';

interface PresentationStore {
  // Preview Stage (Left Monitor)
  previewItem: PresentationItem | null;
  previewIndex: number;

  // Live Stage (Right Monitor & Audience Projector)
  liveItem: PresentationItem | null;
  liveIndex: number;

  // Emergency Toggles
  isBlackout: boolean;
  isClearText: boolean;
  isLogoActive: boolean;

  // Styling
  style: PresentationStyle;

  // Active Overlays (Lower-thirds, Announcements, Quick Slide)
  overlay: ScreenOverlay | null;

  // Service History
  history: { itemTitle: string; slideText: string; timestamp: string }[];

  // Actions
  setPreview: (item: PresentationItem, index: number) => void;
  goLive: (item?: PresentationItem, index?: number) => void;
  nextSlide: () => void;
  prevSlide: () => void;
  toggleBlackout: () => void;
  toggleClearText: () => void;
  toggleLogo: () => void;
  setOverlay: (overlay: ScreenOverlay | null) => void;
  updateStyle: (partial: Partial<PresentationStyle>) => void;
}

const defaultStyle: PresentationStyle = {
  fontSize: 56,
  fontFamily: 'Montserrat',
  textColor: '#ffffff',
  bgColor: '#000000',
  bgType: 'gradient',
  bgValue: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #020617 80%)',
  textAlign: 'center',
  isBold: true,
  isItalic: false,
  transition: 'fade'
};

const bc = typeof window !== 'undefined' ? new BroadcastChannel('agape-media-live') : null;

function broadcastLiveState(state: {
  liveItem: PresentationItem | null;
  liveIndex: number;
  isBlackout: boolean;
  isClearText: boolean;
  isLogoActive: boolean;
  style: PresentationStyle;
  overlay: ScreenOverlay | null;
}) {
  const payload = {
    slide: state.liveItem && state.liveItem.slides[state.liveIndex] ? state.liveItem.slides[state.liveIndex] : null,
    itemTitle: state.liveItem ? state.liveItem.title : '',
    isBlackout: state.isBlackout,
    isClearText: state.isClearText,
    isLogoActive: state.isLogoActive,
    style: state.style,
    overlay: state.overlay
  };

  if (bc) bc.postMessage({ type: 'sync-live', payload });
  if (typeof window !== 'undefined' && (window as any).api?.presentation?.syncLive) {
    (window as any).api.presentation.syncLive(payload);
  }
}

export const usePresentationStore = create<PresentationStore>((set, get) => ({
  previewItem: null,
  previewIndex: 0,

  liveItem: null,
  liveIndex: -1,

  isBlackout: false,
  isClearText: false,
  isLogoActive: false,

  style: defaultStyle,
  overlay: null,
  history: [],

  setPreview: (item, index) => {
    set({ previewItem: item, previewIndex: index });
  },

  goLive: (targetItem, targetIndex) => {
    const s = get();
    const item = targetItem || s.previewItem;
    const idx = targetIndex !== undefined ? targetIndex : (s.previewIndex >= 0 ? s.previewIndex : 0);

    if (!item || !item.slides || item.slides.length === 0) return;

    const newHistory = [...s.history];
    if (item.slides[idx]) {
      newHistory.unshift({
        itemTitle: item.title,
        slideText: item.slides[idx].text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }

    set({
      liveItem: item,
      liveIndex: idx,
      isBlackout: false,
      isClearText: false,
      history: newHistory.slice(0, 50)
    });

    broadcastLiveState({
      ...get(),
      liveItem: item,
      liveIndex: idx,
      isBlackout: false,
      isClearText: false
    });
  },

  nextSlide: () => {
    const s = get();
    if (!s.liveItem) {
      if (s.previewItem) s.goLive(s.previewItem, 0);
      return;
    }

    const n = s.liveItem.slides.length;
    if (s.liveIndex + 1 < n) {
      const nextIdx = s.liveIndex + 1;
      set({ liveIndex: nextIdx, previewIndex: Math.min(nextIdx + 1, n - 1) });
      broadcastLiveState({ ...get(), liveIndex: nextIdx });
    }
  },

  prevSlide: () => {
    const s = get();
    if (!s.liveItem || s.liveIndex <= 0) return;
    const prevIdx = s.liveIndex - 1;
    set({ liveIndex: prevIdx, previewIndex: prevIdx });
    broadcastLiveState({ ...get(), liveIndex: prevIdx });
  },

  toggleBlackout: () => {
    const newVal = !get().isBlackout;
    set({ isBlackout: newVal });
    broadcastLiveState({ ...get(), isBlackout: newVal });
  },

  toggleClearText: () => {
    const newVal = !get().isClearText;
    set({ isClearText: newVal });
    broadcastLiveState({ ...get(), isClearText: newVal });
  },

  toggleLogo: () => {
    const newVal = !get().isLogoActive;
    set({ isLogoActive: newVal });
    broadcastLiveState({ ...get(), isLogoActive: newVal });
  },

  setOverlay: (overlay) => {
    set({ overlay });
    broadcastLiveState({ ...get(), overlay });
  },

  updateStyle: (partial) => {
    const newStyle = { ...get().style, ...partial };
    set({ style: newStyle });
    broadcastLiveState({ ...get(), style: newStyle });
  }
}));
