import React from 'react';
import type { ContentSource } from '../../types';

interface SourceBadgeProps {
  source: ContentSource;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ source }) => {
  if (source === 'textbook') {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
        Textbook
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
      Supplementary (A1 Guide)
    </span>
  );
};
