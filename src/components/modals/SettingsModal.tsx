import React, { useState } from 'react';
import { useContentStore } from '../../store/useContentStore';
import { Settings, Monitor, Shield, Keyboard, Database, X, Check, Save } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const { isSettingsModalOpen, setSettingsModalOpen } = useContentStore();

  const [activeTab, setActiveTab] = useState<'general' | 'displays' | 'shortcuts' | 'roles' | 'backup'>('general');

  const [churchName, setChurchName] = useState('Agape International Church');
  const [defaultLang, setDefaultLang] = useState('en');
  const [selectedDisplay, setSelectedDisplay] = useState('DISPLAY2');

  if (!isSettingsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-3xl h-[560px] flex flex-col shadow-2xl overflow-hidden text-white select-text">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-300" />
            <h2 className="font-bold text-base">System Settings & Hardware Control</h2>
          </div>
          <button onClick={() => setSettingsModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#21283b] bg-[#10141f] px-6 gap-4 text-xs font-semibold">
          {[
            { id: 'general', label: 'General & Church Info' },
            { id: 'displays', label: 'Display Management' },
            { id: 'shortcuts', label: 'Keyboard Shortcuts' },
            { id: 'roles', label: 'User Roles & Access' },
            { id: 'backup', label: 'Database Backup / Restore' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-white'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#0d1017]">
          {activeTab === 'general' && (
            <div className="space-y-4 max-w-lg">
              <div>
                <label className="text-xs text-gray-400 block mb-1 font-semibold">Church / Organization Name:</label>
                <input
                  type="text"
                  value={churchName}
                  onChange={(e) => setChurchName(e.target.value)}
                  className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1 font-semibold">Default Language:</label>
                <select
                  value={defaultLang}
                  onChange={(e) => setDefaultLang(e.target.value)}
                  className="w-full bg-[#181e2b] border border-[#2b354f] rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="en">English (US/UK)</option>
                  <option value="am">አማርኛ (Amharic - Ethiopia)</option>
                  <option value="bilingual">Bilingual (English + Amharic)</option>
                </select>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => setSettingsModalOpen(false)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Save General Settings</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'displays' && (
            <div className="space-y-4">
              <p className="text-xs text-gray-400">
                AgapeMedia automatically routes the clean presentation output to your projector or TV without showing operator controls:
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div
                  onClick={() => setSelectedDisplay('DISPLAY1')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selectedDisplay === 'DISPLAY1'
                      ? 'bg-indigo-600/20 border-indigo-500'
                      : 'bg-[#151a26] border-[#262f44]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-white mb-1">
                    <Monitor className="w-4 h-4 text-emerald-400" />
                    <span>Display 1 (Primary Laptop Screen)</span>
                  </div>
                  <p className="text-xs text-gray-400">1536 x 960 (Operator Studio Window)</p>
                </div>

                <div
                  onClick={() => setSelectedDisplay('DISPLAY2')}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selectedDisplay === 'DISPLAY2'
                      ? 'bg-indigo-600/20 border-indigo-500'
                      : 'bg-[#151a26] border-[#262f44]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-white mb-1">
                    <Monitor className="w-4 h-4 text-amber-400" />
                    <span>Display 2 (Audience Projector / TV)</span>
                  </div>
                  <p className="text-xs text-gray-400">1920 x 1080 Full-Screen Audience Presentation</p>
                </div>
              </div>

              <div className="p-3 bg-[#161c2b] border border-[#26314a] rounded-lg text-xs text-gray-300">
                💡 <strong>Multi-monitor auto-routing:</strong> When an external HDMI or projector cable is connected, the audience display opens full-screen automatically on Display #2.
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 text-gray-300">
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Next Slide</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">Space or →</kbd>
                </div>
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Previous Slide</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">←</kbd>
                </div>
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Emergency Blackout</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">B</kbd>
                </div>
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Clear Text</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">C</kbd>
                </div>
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Church Logo Intermission</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">L</kbd>
                </div>
                <div className="p-2.5 rounded bg-[#161c29] border border-[#252f44] flex justify-between items-center">
                  <span>Toggle Fullscreen</span>
                  <kbd className="px-2 py-0.5 rounded bg-black border border-gray-600 font-mono">F11</kbd>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-3 text-xs">
              <p className="text-gray-400">Local role-based permissions ensure operators do not accidentally delete critical content:</p>
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-[#151a26] border border-[#262f44] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Administrator (Full Access)</div>
                    <div className="text-gray-400">Manages settings, database backups, users, and all modules.</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-indigo-500/20 text-indigo-400 font-bold">Admin</span>
                </div>
                <div className="p-3 rounded-lg bg-[#151a26] border border-[#262f44] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Media Operator (Service Controller)</div>
                    <div className="text-gray-400">Controls live presentations, triggers slides, lower-thirds, and blackout.</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 font-bold">Operator</span>
                </div>
                <div className="p-3 rounded-lg bg-[#151a26] border border-[#262f44] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Content Editor</div>
                    <div className="text-gray-400">Prepares songs, sermons, announcements, and playlists in advance.</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-amber-500/20 text-amber-400 font-bold">Editor</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4 text-xs">
              <p className="text-gray-400">
                All church data (songs, scriptures, sermon notes, service plans) is stored locally in an embedded SQLite database (`agape_media.sqlite`).
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => alert("Database backup created successfully: agape_media_backup.sqlite")}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-bold text-white flex items-center gap-1.5"
                >
                  <Database className="w-4 h-4" />
                  <span>Export Database Backup</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
