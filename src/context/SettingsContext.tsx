import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../lib/db';
import type { FontPresetId, ThemeMode, UserSettings } from '../types';

export interface FontPreset {
  id: FontPresetId;
  label: string;
  px: number;
}

export const FONT_PRESETS: FontPreset[] = [
  { id: 'small', label: 'Small', px: 14 },
  { id: 'default', label: 'Default', px: 16 },
  { id: 'large', label: 'Large', px: 19 },
  { id: 'xlarge', label: 'Extra Large', px: 22 },
  { id: 'xxlarge', label: 'Very Large', px: 26 },
];

interface SettingsContextValue {
  settings: UserSettings;
  isDark: boolean;
  isLoaded: boolean;
  updateSettings: (patch: Partial<UserSettings>) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setFontSizePx: (px: number) => void;
  resetFontSize: () => void;
  activePresetLabel: string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function resolveIsDark(theme: ThemeMode): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

function applyDocumentPreferences(settings: UserSettings): void {
  const clamped = Math.min(28, Math.max(13, Math.round(settings.fontSizePx)));
  const readerScale = Number((clamped / 16).toFixed(2));
  const root = document.documentElement;
  root.style.setProperty('--app-font-size-px', `${clamped}px`);
  root.style.setProperty('--app-line-height', settings.lineSpacing === 'relaxed' ? '1.8' : '1.6');
  root.style.setProperty('--reader-scale', String(Math.min(1.55, Math.max(0.85, readerScale))));
  root.classList.toggle('dark', resolveIsDark(settings.theme));
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches,
  );
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadSettings().then((loaded) => {
      if (!active) return;
      setSettings(loaded);
      applyDocumentPreferences(loaded);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    applyDocumentPreferences(settings);
    if (isLoaded) {
      saveSettings(settings);
    }
  }, [settings, systemDark, isLoaded]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const setTheme = (theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  };

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: resolveIsDark(prev.theme) ? 'light' : 'dark',
    }));
  };

  const setFontSizePx = (px: number) => {
    const clamped = Math.min(28, Math.max(13, Math.round(px)));
    setSettings((prev) => ({ ...prev, fontSizePx: clamped }));
  };

  const resetFontSize = () => {
    setSettings((prev) => ({ ...prev, fontSizePx: DEFAULT_SETTINGS.fontSizePx }));
  };

  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);
  const matchingPreset = FONT_PRESETS.find((p) => p.px === settings.fontSizePx);
  const activePresetLabel = matchingPreset ? matchingPreset.label : `${settings.fontSizePx}px`;

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isDark,
        isLoaded,
        updateSettings,
        setTheme,
        toggleTheme,
        setFontSizePx,
        resetFontSize,
        activePresetLabel,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
