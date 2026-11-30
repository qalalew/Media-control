import React from 'react';
import { useContentStore } from '../../store/useContentStore';
import { usePresentationStore } from '../../store/usePresentationStore';
import { Calendar, Trash2, ArrowUp, ArrowDown, Download, Upload, X, Play } from 'lucide-react';

export const ServicePlannerModal: React.FC = () => {
  const { isPlannerModalOpen, setPlannerModalOpen, playlist, removeItemFromPlaylist, reorderPlaylist, setPlaylist } = useContentStore();
  const { goLive, setPreview } = usePresentationStore();

  if (!isPlannerModalOpen) return null;

  const exportServicePlan = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(playlist, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `agape_service_plan_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importServicePlan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setPlaylist(imported);
          alert("Service plan imported successfully!");
        }
      } catch (err) {
        alert("Failed to read service plan file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 select-none">
      <div className="bg-[#141824] border border-[#262f47] rounded-xl w-full max-w-3xl h-[580px] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#21283b] bg-[#10141f]">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base">Service Planner & Order of Worship</h2>
          </div>
          <button onClick={() => setPlannerModalOpen(false)} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[#21283b] bg-[#121622] text-xs">
          <span className="text-gray-400 font-medium">
            {playlist.length} items scheduled in this service
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={exportServicePlan}
              className="px-3 py-1.5 rounded-lg bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Service JSON</span>
            </button>
            <label className="px-3 py-1.5 rounded-lg bg-[#1c2233] hover:bg-[#252e45] border border-[#2b354f] text-gray-200 font-semibold flex items-center gap-1.5 transition cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Import Service JSON</span>
              <input type="file" accept=".json" onChange={importServicePlan} className="hidden" />
            </label>
          </div>
        </div>

        {/* Service Playlist List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-2.5 bg-[#0e121a]">
          {playlist.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-xs">
              Service playlist is empty. Add songs, scriptures, and sermons from the left sidebar.
            </div>
          ) : (
            playlist.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg bg-[#161c28] border border-[#263147] hover:border-indigo-500/50 transition group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#202738] flex items-center justify-center text-xs font-bold text-gray-400">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-white flex items-center gap-2">
                      <span>{item.title}</span>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                        {item.type}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {item.slides.length} slides {item.author ? `• by ${item.author}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setPreview(item, 0);
                      setPlannerModalOpen(false);
                    }}
                    title="Load to Preview"
                    className="p-1.5 rounded hover:bg-[#222a3d] text-emerald-400"
                  >
                    <Play className="w-4 h-4" />
                  </button>

                  <button
                    disabled={idx === 0}
                    onClick={() => reorderPlaylist(idx, idx - 1)}
                    className="p-1.5 rounded hover:bg-[#222a3d] text-gray-400 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    disabled={idx === playlist.length - 1}
                    onClick={() => reorderPlaylist(idx, idx + 1)}
                    className="p-1.5 rounded hover:bg-[#222a3d] text-gray-400 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeItemFromPlaylist(item.id)}
                    className="p-1.5 rounded hover:bg-red-500/20 text-red-400 ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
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
