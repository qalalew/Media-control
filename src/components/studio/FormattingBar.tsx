import React from 'react';
import { usePresentationStore } from '../../store/usePresentationStore';
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RotateCcw,
  Palette,
  Layers,
  Image as ImageIcon
} from 'lucide-react';

export const FormattingBar: React.FC = () => {
  const { style, updateStyle } = usePresentationStore();

  const fontFamilies = [
    { label: 'Montserrat', value: 'Montserrat' },
    { label: 'Noto Sans Ethiopic (አማርኛ)', value: 'Noto Sans Ethiopic' },
    { label: 'Nyala (Ethiopic)', value: 'Nyala' },
    { label: 'Inter', value: 'Inter' },
    { label: 'Segoe UI', value: 'Segoe UI' },
    { label: 'Georgia', value: 'Georgia' }
  ];

  const bgPresets = [
    {
      label: 'Synthwave Sun (Screenshot)',
      value: 'radial-gradient(circle at 50% 60%, #1e1145 0%, #060314 85%)'
    },
    {
      label: 'Deep Cosmic Blue',
      value: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #020617 80%)'
    },
    {
      label: 'Royal Gold & Navy',
      value: 'radial-gradient(circle at 50% 50%, #172554 0%, #090e1a 90%)'
    },
    {
      label: 'Warm Crimson Church',
      value: 'radial-gradient(circle at 50% 50%, #450a0a 0%, #0b0202 85%)'
    },
    {
      label: 'Pure Minimal Black',
      value: '#000000'
    }
  ];

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-[#212738] bg-[#121622] select-none text-xs text-gray-300 overflow-x-auto">
      {/* Font Size Selector: - 56 + */}
      <div className="flex items-center bg-[#1c2233] border border-[#2b354f] rounded overflow-hidden">
        <button
          onClick={() => updateStyle({ fontSize: Math.max(24, style.fontSize - 4) })}
          className="px-2.5 py-1 hover:bg-[#252e45] text-gray-300 font-bold"
        >
          -
        </button>
        <span className="px-2 py-1 font-mono font-bold text-white min-w-[32px] text-center">
          {style.fontSize}
        </span>
        <button
          onClick={() => updateStyle({ fontSize: Math.min(96, style.fontSize + 4) })}
          className="px-2.5 py-1 hover:bg-[#252e45] text-gray-300 font-bold"
        >
          +
        </button>
      </div>

      {/* Bold & Italic */}
      <div className="flex items-center bg-[#1c2233] border border-[#2b354f] rounded overflow-hidden">
        <button
          onClick={() => updateStyle({ isBold: !style.isBold })}
          className={`p-1.5 hover:bg-[#252e45] transition ${style.isBold ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}
          title="Toggle Bold"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => updateStyle({ isItalic: !style.isItalic })}
          className={`p-1.5 hover:bg-[#252e45] transition ${style.isItalic ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}
          title="Toggle Italic"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Alignments */}
      <div className="flex items-center bg-[#1c2233] border border-[#2b354f] rounded overflow-hidden">
        <button
          onClick={() => updateStyle({ textAlign: 'left' })}
          className={`p-1.5 hover:bg-[#252e45] ${style.textAlign === 'left' ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}
          title="Align Left"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => updateStyle({ textAlign: 'center' })}
          className={`p-1.5 hover:bg-[#252e45] ${style.textAlign === 'center' ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}
          title="Align Center"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => updateStyle({ textAlign: 'right' })}
          className={`p-1.5 hover:bg-[#252e45] ${style.textAlign === 'right' ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}
          title="Align Right"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Font Family Dropdown */}
      <div className="flex items-center px-2 py-1 bg-[#1c2233] border border-[#2b354f] rounded">
        <select
          value={style.fontFamily}
          onChange={(e) => updateStyle({ fontFamily: e.target.value })}
          className="bg-transparent text-white font-medium outline-none cursor-pointer"
        >
          {fontFamilies.map((f) => (
            <option key={f.value} value={f.value} className="bg-[#1c2233]">
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Background Selector */}
      <div className="flex items-center gap-1 px-2.5 py-1 bg-[#1c2233] border border-[#2b354f] rounded">
        <Palette className="w-3.5 h-3.5 text-amber-400" />
        <select
          onChange={(e) => updateStyle({ bgValue: e.target.value, bgType: 'gradient' })}
          className="bg-transparent text-white font-medium outline-none cursor-pointer max-w-[140px] truncate"
        >
          <option value="" disabled selected>Background Preset</option>
          {bgPresets.map((bg) => (
            <option key={bg.label} value={bg.value} className="bg-[#1c2233]">
              {bg.label}
            </option>
          ))}
        </select>
      </div>

      {/* Text Color Picker */}
      <div className="flex items-center gap-1 px-2 py-1 bg-[#1c2233] border border-[#2b354f] rounded">
        <span className="text-[11px] font-bold">Color:</span>
        <input
          type="color"
          value={style.textColor}
          onChange={(e) => updateStyle({ textColor: e.target.value })}
          className="w-5 h-5 rounded cursor-pointer bg-transparent border-0"
        />
      </div>

      {/* Reset Formatting */}
      <button
        onClick={() =>
          updateStyle({
            fontSize: 56,
            fontFamily: 'Montserrat',
            textColor: '#ffffff',
            textAlign: 'center',
            isBold: true,
            isItalic: false
          })
        }
        className="p-1.5 hover:bg-[#252e45] rounded bg-[#1c2233] border border-[#2b354f] text-gray-400 hover:text-white transition ml-auto"
        title="Reset to default formatting"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
