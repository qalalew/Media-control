import React from 'react';
import {
  Music2,
  BookOpen,
  FileText,
  Megaphone,
  Image as ImageIcon,
  Calendar,
  Clock,
  Settings,
  HelpCircle,
  FolderOpen
} from 'lucide-react';
import { useContentStore } from '../../store/useContentStore';

export const SidebarRail: React.FC = () => {
  const {
    activeModule,
    setActiveModule,
    setSongModalOpen,
    setBibleModalOpen,
    setSermonModalOpen,
    setAnnouncementModalOpen,
    setMediaModalOpen,
    setPlannerModalOpen,
    setSettingsModalOpen
  } = useContentStore();

  const navItems = [
    {
      id: 'songs',
      label: 'Worship Songs',
      icon: Music2,
      onClick: () => {
        setActiveModule('songs');
        setSongModalOpen(true);
      }
    },
    {
      id: 'bible',
      label: 'Bible Scripture',
      icon: BookOpen,
      onClick: () => {
        setActiveModule('bible');
        setBibleModalOpen(true);
      }
    },
    {
      id: 'sermon',
      label: 'Sermon Presentation',
      icon: FileText,
      onClick: () => {
        setActiveModule('sermon');
        setSermonModalOpen(true);
      }
    },
    {
      id: 'announcements',
      label: 'Announcements',
      icon: Megaphone,
      onClick: () => {
        setActiveModule('announcements');
        setAnnouncementModalOpen(true);
      }
    },
    {
      id: 'media',
      label: 'Media Library & Slides',
      icon: ImageIcon,
      onClick: () => {
        setActiveModule('media');
        setMediaModalOpen(true);
      }
    },
    {
      id: 'planner',
      label: 'Service Planner',
      icon: Calendar,
      onClick: () => {
        setActiveModule('planner');
        setPlannerModalOpen(true);
      }
    }
  ];

  return (
    <aside className="w-14 bg-[#10141d] border-r border-[#212738] flex flex-col items-center py-3 select-none justify-between z-20">
      {/* Top Module Icons */}
      <div className="flex flex-col items-center gap-3 w-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={item.onClick}
              title={item.label}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition group relative ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a2130]'
              }`}
            >
              <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
              {/* Tooltip */}
              <span className="absolute left-14 px-2 py-1 bg-[#1a2130] text-white text-xs rounded border border-[#2a344d] whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition z-50 shadow-xl">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Icons */}
      <div className="flex flex-col items-center gap-3 w-full border-t border-[#212738] pt-3">
        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          PRO
        </span>

        <button
          onClick={() => setSettingsModalOpen(true)}
          title="System Settings & Displays"
          className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#1a2130] transition group relative"
        >
          <Settings className="w-5 h-5" />
          <span className="absolute left-14 px-2 py-1 bg-[#1a2130] text-white text-xs rounded border border-[#2a344d] whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition z-50">
            Settings & Displays
          </span>
        </button>
      </div>
    </aside>
  );
};
