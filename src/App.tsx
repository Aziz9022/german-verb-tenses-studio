import React, { useEffect, useState } from 'react';
import { SettingsProvider } from './context/SettingsContext';
import { ProgressProvider } from './context/ProgressContext';
import { AppShell, type AppRoute } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { LearningPathPage } from './pages/LearningPathPage';
import { TextbookReaderPage } from './pages/TextbookReaderPage';
import { ConjugationLabPage } from './pages/ConjugationLabPage';
import { PracticeArenaPage } from './pages/PracticeArenaPage';
import { GrammarGuidePage } from './pages/GrammarGuidePage';
import { SentenceBuilderPage } from './pages/SentenceBuilderPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { NotebookPage } from './pages/NotebookPage';
import { SettingsPage } from './pages/SettingsPage';

interface ParsedHash {
  route: AppRoute;
  param?: string;
}

const VALID_ROUTES: AppRoute[] = [
  'dashboard',
  'learn',
  'reader',
  'lab',
  'practice',
  'guide',
  'builder',
  'vocab',
  'notebook',
  'settings',
];

function parseHashRoute(): ParsedHash {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { route: 'dashboard' };
  const [segment, param] = raw.split('/');
  if (VALID_ROUTES.includes(segment as AppRoute)) {
    return { route: segment as AppRoute, param: param ? decodeURIComponent(param) : undefined };
  }
  return { route: 'dashboard' };
}

function buildHash(route: AppRoute, param?: string): string {
  return param ? `#/${route}/${encodeURIComponent(param)}` : `#/${route}`;
}

const AppRouter: React.FC = () => {
  const [locationState, setLocationState] = useState<ParsedHash>(() => parseHashRoute());

  useEffect(() => {
    const onHashChange = () => setLocationState(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (route: AppRoute, param?: string) => {
    const nextHash = buildHash(route, param);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setLocationState({ route, param });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell currentRoute={locationState.route} onNavigate={navigate}>
      {locationState.route === 'dashboard' && <DashboardPage onNavigate={navigate} />}
      {locationState.route === 'learn' && (
        <LearningPathPage
          selectedUnitId={locationState.param}
          onSelectUnit={(unitId) => navigate('learn', unitId)}
          onNavigate={navigate}
        />
      )}
      {locationState.route === 'reader' && (
        <TextbookReaderPage
          chapterId={locationState.param}
          onSelectChapter={(chapterId) => navigate('reader', chapterId)}
        />
      )}
      {locationState.route === 'lab' && <ConjugationLabPage initialVerbId={locationState.param} />}
      {locationState.route === 'practice' && (
        <PracticeArenaPage initialFilter={locationState.param} />
      )}
      {locationState.route === 'guide' && <GrammarGuidePage onNavigate={navigate} />}
      {locationState.route === 'builder' && <SentenceBuilderPage />}
      {locationState.route === 'vocab' && <VocabularyPage onNavigate={navigate} />}
      {locationState.route === 'notebook' && <NotebookPage onNavigate={navigate} />}
      {locationState.route === 'settings' && <SettingsPage />}
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <ProgressProvider>
        <AppRouter />
      </ProgressProvider>
    </SettingsProvider>
  );
};

export default App;
