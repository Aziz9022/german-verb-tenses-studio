import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../lib/db';
import type { FontPresetId, UserSettings } from '../types';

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
  isLoaded: boolean;
  updateSettings: (patch: Partial<UserSettings>) => void;
  setFontSizePx: (px: number) => void;
  resetFontSize: () => void;
  activePresetLabel: string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function applyDocumentTypography(settings: UserSettings): void {
  const clamped = Math.min(28, Math.max(13, Math.round(settings.fontSizePx)));
  const readerScale = Number((clamped / 16).toFixed(2));
  const root = document.documentElement;
  root.style.setProperty('--app-font-size-px', `${clamped}px`);
  root.style.setProperty('--app-line-height', settings.lineSpacing === 'relaxed' ? '1.8' : '1.6');
  root.style.setProperty('--reader-scale', String(Math.min(1.55, Math.max(0.85, readerScale))));
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadSettings().then((loaded) => {
      if (!active) return;
      setSettings(loaded);
      applyDocumentTypography(loaded);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyDocumentTypography(settings);
    if (isLoaded) {
      saveSettings(settings);
    }
  }, [settings, isLoaded]);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const setFontSizePx = (px: number) => {
    const clamped = Math.min(28, Math.max(13, Math.round(px)));
    setSettings((prev) => ({ ...prev, fontSizePx: clamped }));
  };

  const resetFontSize = () => {
    setSettings((prev) => ({ ...prev, fontSizePx: DEFAULT_SETTINGS.fontSizePx }));
  };

  const matchingPreset = FONT_PRESETS.find((p) => p.px === settings.fontSizePx);
  const activePresetLabel = matchingPreset ? matchingPreset.label : `${settings.fontSizePx}px`;

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoaded,
        updateSettings,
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
