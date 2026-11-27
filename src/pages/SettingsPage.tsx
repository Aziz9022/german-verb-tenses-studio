import React, { useRef, useState } from 'react';
import {
  Download,
  RotateCcw,
  Trash2,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import { FONT_PRESETS, useSettings } from '../context/SettingsContext';
import { useProgress } from '../context/ProgressContext';
import {
  buildBackupPayload,
  clearAllStoredData,
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  parseBackupPayload,
} from '../lib/db';
import { isSpeechSupported, speakGerman } from '../lib/speech';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, setFontSizePx, resetFontSize } = useSettings();
  const { progress, replaceAllProgress, resetProgress } = useProgress();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = () => {
    const payload = buildBackupPayload(settings, progress);
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deutschverb-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    setStatusMessage('Personal learning backup downloaded as JSON.');
    setErrorMessage(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseBackupPayload(text);
      updateSettings(restored.settings);
      replaceAllProgress(restored.progress);
      setStatusMessage(
        `Backup restored (${restored.progress.attempts.length} attempts, ${restored.progress.completedLessonIds.length} lessons, ${restored.progress.notes.length} notes).`,
      );
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not import backup file.');
      setStatusMessage(null);
    } finally {
      e.target.value = '';
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm('Reset all local learning progress, notes, and settings?')) return;
    await clearAllStoredData();
    updateSettings(DEFAULT_SETTINGS);
    replaceAllProgress(DEFAULT_PROGRESS);
    resetProgress();
    setStatusMessage('All local data reset to defaults.');
  };

  return (
    <div className="space-y-6">
      {/* Global Font & Reading Accessibility */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Type className="h-5 w-5 text-blue-600" />
              Global Font Size &amp; Reading Accessibility
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Adjusts actual text size across the entire app (navigation, lessons, tables,
              exercises, and Textbook Reader) using relative <code>rem</code> units. Saved
              automatically in IndexedDB.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFontSize}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Default (16px)
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="global-font-slider" className="text-sm font-semibold text-slate-800">
              Base Text Size: <span className="text-blue-700">{settings.fontSizePx}px</span>
            </label>
            <span className="text-xs text-slate-500">Range: 13px – 28px</span>
          </div>
          <input
            id="global-font-slider"
            type="range"
            min={13}
            max={28}
            step={1}
            value={settings.fontSizePx}
            onChange={(e) => setFontSizePx(Number(e.target.value))}
            className="w-full accent-blue-600"
          />

          <div className="flex flex-wrap gap-2">
            {FONT_PRESETS.map((preset) => {
              const active = settings.fontSizePx === preset.px;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setFontSizePx(preset.px)}
                  className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.label} ({preset.px}px)
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
          <div>
            <div className="text-sm font-semibold text-slate-800 mb-2">Line Spacing</div>
            <div className="flex gap-2">
              {(['comfortable', 'relaxed'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSettings({ lineSpacing: mode })}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium capitalize ${
                    settings.lineSpacing === mode
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-800">
                German Speech Rate ({settings.speechRate.toFixed(2)}x)
              </span>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    speakGerman('Wir lernen heute deutsche Verben.', settings.speechRate)
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Test Voice
                </button>
              )}
            </div>
            <input
              type="range"
              min={0.65}
              max={1.2}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) => updateSettings({ speechRate: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <div className="text-sm font-semibold text-slate-800">
              Show Textbook vs. Supplementary Badges
            </div>
            <p className="text-xs text-slate-500">
              Visually distinguishes original textbook material from supplementary A1 explanations.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showSupplementaryBadges}
            onClick={() =>
              updateSettings({ showSupplementaryBadges: !settings.showSupplementaryBadges })
            }
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              settings.showSupplementaryBadges
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-white text-slate-600'
            }`}
          >
            {settings.showSupplementaryBadges ? 'Visible' : 'Hidden'}
          </button>
        </div>

        {/* Live Reading Preview */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
            Live Reading Preview
          </div>
          <p className="text-slate-800">
            <strong>Wir essen Sauerkraut.</strong> — In German, the present tense expresses what
            is happening now, happens regularly, or will happen soon.
          </p>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Backup &amp; Restore Personal Learning Data
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            IndexedDB storage stays inside this browser origin (for example,{' '}
            <code>localhost</code> and your deployed GitHub Pages URL store data separately).
            Export a JSON backup anytime to move or protect your progress, mistakes, vocabulary
            bookmarks, and notes.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Export Backup (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" />
            Restore from Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
            Reset All Local Data
          </button>
        </div>

        {statusMessage && (
          <p className="text-sm font-medium text-emerald-700" role="status">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {errorMessage}
          </p>
        )}
      </section>
    </div>
  );
};
