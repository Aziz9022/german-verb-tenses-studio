import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BookMarked,
  BookOpen,
  Compass,
  Dumbbell,
  FlaskConical,
  LayoutDashboard,
  Menu,
  NotebookPen,
  Puzzle,
  Settings,
  X,
} from 'lucide-react';
import { QuickFontSizeControl } from '../common/FontSizeControl';

export type AppRoute =
  | 'dashboard'
  | 'learn'
  | 'reader'
  | 'lab'
  | 'practice'
  | 'guide'
  | 'builder'
  | 'vocab'
  | 'notebook'
  | 'settings';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, param?: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'learn', label: 'Learning Path', icon: Compass },
  { id: 'reader', label: 'Textbook Reader', icon: BookOpen },
  { id: 'lab', label: 'Conjugation Lab', icon: FlaskConical },
  { id: 'practice', label: 'Practice Arena', icon: Dumbbell },
  { id: 'guide', label: 'Tense & Verb Guide', icon: ArrowLeftRight },
  { id: 'builder', label: 'Sentence Builder', icon: Puzzle },
  { id: 'vocab', label: 'Verb Vocabulary', icon: BookMarked },
  { id: 'notebook', label: 'Notebook & Mistakes', icon: NotebookPen },
  { id: 'settings', label: 'Settings & Data', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({ currentRoute, onNavigate, children }) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleNavClick = (route: AppRoute) => {
    onNavigate(route);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[272px] lg:shrink-0 lg:flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
            A1 → B1 German Verbs
          </div>
          <h1 className="mt-1 text-lg font-bold text-slate-900 leading-snug">
            DeutschVerb Studio
          </h1>
          <p className="mt-1 text-xs text-slate-500 leading-normal">
            Practice Makes Perfect: German Verb Tenses (2nd Ed.)
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium leading-snug transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 border border-blue-200'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          Saved locally in your browser (IndexedDB). No server required.
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-base font-bold text-slate-900">DeutschVerb Studio</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = currentRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium leading-snug ${
                      isActive
                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <span className="text-sm font-semibold text-slate-800 block">
                {NAV_ITEMS.find((n) => n.id === currentRoute)?.label || 'DeutschVerb Studio'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <QuickFontSizeControl />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};
