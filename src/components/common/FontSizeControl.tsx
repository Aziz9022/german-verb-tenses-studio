import React, { useState } from 'react';
import { RotateCcw, Type } from 'lucide-react';
import { FONT_PRESETS, useSettings } from '../../context/SettingsContext';

export const QuickFontSizeControl: React.FC = () => {
  const { settings, setFontSizePx, resetFontSize, activePresetLabel } = useSettings();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1">
        <button
          type="button"
          onClick={() => setFontSizePx(settings.fontSizePx - 1)}
          disabled={settings.fontSizePx <= 13}
          aria-label="Decrease global font size"
          className="rounded px-1.5 py-0.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          A-
        </button>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open font size settings"
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <Type className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>{activePresetLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => setFontSizePx(settings.fontSizePx + 1)}
          disabled={settings.fontSizePx >= 28}
          aria-label="Increase global font size"
          className="rounded px-1.5 py-0.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
        >
          A+
        </button>
      </div>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl"
          role="dialog"
          aria-label="Quick Font Size Adjuster"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Text Size ({settings.fontSizePx}px)
            </span>
            <button
              type="button"
              onClick={resetFontSize}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
          <input
            type="range"
            min={13}
            max={28}
            step={1}
            value={settings.fontSizePx}
            onChange={(e) => setFontSizePx(Number(e.target.value))}
            aria-label="Global font size slider"
            className="mb-3 w-full accent-blue-600"
          />
          <div className="flex flex-wrap gap-1.5">
            {FONT_PRESETS.map((preset) => {
              const active = settings.fontSizePx === preset.px;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setFontSizePx(preset.px)}
                  className={`rounded-md border px-2 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
