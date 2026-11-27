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
      className={`inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    >
      <Volume2 className="h-3.5 w-3.5 shrink-0 text-blue-600" />
      {label && <span>{label}</span>}
    </button>
  );
};
