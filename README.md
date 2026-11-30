# Agape Church Media Control System

A professional, reliable, modern desktop Church Media Control System built for churches, ministries, and religious gatherings to prepare, manage, and display presentations through an advanced operator studio and dual-screen audience output.

Designed specifically for real-world worship environments with an offline-first architecture, sub-frame presentation transitions, multi-language support (English & Amharic Unicode), and instant operator control.

*(Note: Per architecture specifications, this system is purely presentation-focused and does NOT include live streaming or broadcasting tools.)*

---

## 🌟 Key Capabilities & Features

### 1. Dual-Monitor Studio Workspace
- **Side-by-Side In-Window Monitors**: The operator studio displays both **PREVIEW (Green Stage)** and **LIVE OUTPUT (Red Stage)** side-by-side within the exact same workspace window.
- **Dedicated Clean Audience Display**: An independent, borderless full-screen output automatically placed on the secondary display (projector, LED wall, or TV) with zero UI controls exposed to the congregation.
- **Single-Screen Fallback**: When only one display is attached, the audience screen launches in a floating 16:9 test window.
- **Auto-Fitting Typography**: Scripture and lyrics dynamically calculate font scaling so text never wraps awkwardly or overflows the audience screen.

### 2. Worship Song Management
- Add, edit, organize, and search songs by title, lyrics, or category.
- Full bilingual support with seamless **Amharic (ግዕዝ)** and **English** typography.
- Intelligent verse splitting: auto-tags `SOLO`, `CHORUS`, `VERSE 1`, `VERSE 2`, `BRIDGE`, and `UP NEXT`.
- Dynamic slide editing and instant projection.

### 3. Integrated Bible Presentation Module
- Multi-translation scripture engine supporting **King James Version (KJV)** and **Amharic 1954 (አዲሱ መደበኛ ትርጉም / ብሉይና ሐዲስ ኪዳን)**.
- Chapter and verse navigator with direct search.
- Dual-mode projection: Instant Full-Slide Scripture or Lower-Third Scripture Banner.

### 4. Pre-Prepared Slide Deck & Canva Importer
- Import pre-prepared presentation decks directly into the service playlist.
- Full support for image exports from **PowerPoint**, **Canva**, Keynote, and Google Slides (`.png`, `.jpg`, `.jpeg`, `.webp`).
- Drag-and-drop slide sequencing with thumbnail previews.

### 5. Sermon Presentation Engine
- Sermon title, preacher name, date, and main scripture tags.
- Point-by-point outline builder with auto-generated sermon slides.
- Preacher notes and operator stage prompts.

### 6. Dynamic Overlays & Church Announcements
- **Speaker Name Lower-Thirds**: Elegant presenter cards on screen.
- **Scrolling Announcements**: Event notices, midweek gatherings, and celebrations.
- **Quick Slides**: Emergency announcements typed and presented on the fly.

### 7. Emergency Operator Controls
- **STOP / GO LIVE**: Instant transition from preview to audience projection.
- **Blank Screen (B)**: Immediate dark blackout for prayer or reverent moments.
- **Clear Text (C)**: Clears text while maintaining video/ambient background.
- **Logo Break (L)**: Displays the church's branded insignia.

---

## 💻 Tech Stack

- **Framework**: Electron 33+
- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: SQLite (embedded via `sql.js` with automatic disk synchronization to `data/agape_media.sqlite`)
- **Display Sync**: IPC & HTML5 BroadcastChannel

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) (v18 or higher recommended)
- Git

### Installation & Run

1. Clone the repository:
   ```bash
   git clone https://github.com/qalalew/Media-control.git
   cd Media-control
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the frontend:
   ```bash
   npm run build
   ```

4. Launch the application:
   ```bash
   npm start
   ```

To run in development mode with hot-reloading:
```bash
npm run dev
```

To package a standalone executable for Windows/macOS:
```bash
npm run dist
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Space` or `→` | Advance to Next Slide |
| `←` | Return to Previous Slide |
| `Enter` | Go Live (Push Preview to Audience) |
| `B` | Toggle Blackout / Blank Screen |
| `C` | Toggle Clear Text |
| `L` | Toggle Church Logo Break |
| `F11` | Toggle Projector Fullscreen |
| `Esc` | Close Active Modal / Dismiss Overlay |

---

## 📁 Project Architecture

```
├── electron/
│   └── database.js            # SQLite database schema, migrations & seed data
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopToolbar.tsx     # Header, active status, display selector & clock
│   │   │   └── SidebarRail.tsx    # Left navigation rail (Music, Bible, Sermon, etc.)
│   │   ├── studio/
│   │   │   ├── DualMonitorStage.tsx # PREVIEW & LIVE OUTPUT monitors (side-by-side)
│   │   │   ├── ControlToolbar.tsx   # STOP/GO LIVE, transitions, blank, clear
│   │   │   ├── FormattingBar.tsx    # Font family, size, alignment, background presets
│   │   │   ├── SlideDeck.tsx        # Horizontal slide cards with tags & live marker
│   │   │   └── OverlaysDock.tsx     # Speaker cards, announcements & quick slides
│   │   └── modals/
│   │       ├── SongManagerModal.tsx    # Lyrics & song editor
│   │       ├── BibleModuleModal.tsx    # Scripture lookup (KJV & Amharic)
│   │       ├── SermonManagerModal.tsx  # Sermon notes & points
│   │       ├── MediaLibraryModal.tsx   # Media files & Canva/PPT slide importer
│   │       ├── AnnouncementModal.tsx   # Church bulletins & banners
│   │       ├── ServicePlannerModal.tsx # Order of service organizer
│   │       └── SettingsModal.tsx       # Display routing, branding & backups
│   ├── store/
│   │   ├── usePresentationStore.ts  # Presentation state & live broadcast
│   │   └── useContentStore.ts       # Service playlist & dialog state
│   ├── types/
│   │   └── index.ts                 # Full TypeScript definitions
│   ├── App.tsx                      # Studio workspace layout
│   └── main.tsx                     # React entrypoint
├── dist-react/                      # Production Vite build assets
├── main.js                          # Electron main process & display management
├── preload.js                       # Secure IPC context bridge
├── projector.html                   # External audience presentation output
└── package.json
```

---

## 📄 License
MIT License. Open-source for churches and ministries worldwide.
