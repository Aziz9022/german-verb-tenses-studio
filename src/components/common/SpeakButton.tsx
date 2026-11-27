import React from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakGerman } from '../../lib/speech';
import { useSettings } from '../../context/SettingsContext';

interface SpeakButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({ text, label, className = '' }) => {
  const { settings } = useSettings();
  if (!isSpeechSupported()) return null;

  return (
    <button
      type="button"
      onClick={() => speakGerman(text, settings.speechRate)}
      title={`Listen to pronunciation: ${text}`}
      aria-label={`Pronounce ${text}`}
      className={`inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    >
      <Volume2 className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
      {label && <span>{label}</span>}
    </button>
  );
};
