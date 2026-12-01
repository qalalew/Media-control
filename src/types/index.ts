export interface Slide {
  id: string;
  sectionTag: string; // SOLO, CHORUS, VERSE 1, VERSE 2, BRIDGE, TITLE, POINT
  text: string;
  reference?: string;
  bgType?: 'color' | 'image' | 'video' | 'gradient';
  bgValue?: string;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  isBold?: boolean;
  isItalic?: boolean;
  notes?: string;
}

export interface PresentationItem {
  id: string;
  type: 'song' | 'bible' | 'sermon' | 'announcement' | 'media' | 'deck' | 'liturgy';
  title: string;
  subtitle?: string;
  author?: string;
  category?: string;
  slides: Slide[];
}

export interface ServicePlan {
  id: string;
  title: string;
  date: string;
  notes?: string;
  items: PresentationItem[];
}

export interface DisplayInfo {
  id: number;
  label: string;
  bounds: { x: number; y: number; width: number; height: number };
  isPrimary: boolean;
}

export interface ScreenOverlay {
  type: 'speaker' | 'announcement' | 'quick';
  title: string;
  subtitle?: string;
  visible: boolean;
}

export interface PresentationStyle {
  fontSize: number;
  fontFamily: string;
  textColor: string;
  bgColor: string;
  bgType: 'color' | 'image' | 'video' | 'gradient';
  bgValue: string;
  textAlign: 'left' | 'center' | 'right';
  isBold: boolean;
  isItalic: boolean;
  transition: 'fade' | 'slide' | 'zoom' | 'none';
}
