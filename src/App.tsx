import React, { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { ActiveRoute } from './types';
import { STUDIES } from './data/studies';
import { CLINICAL_CASES } from './data/cases';
import { QUIZ_QUESTIONS } from './data/quizzes';
import {
  loadBookmarks,
  loadCompletedCases,
  loadQuizProgress,
  loadStudyNotes,
  loadTheme,
  markCaseCompleted,
  recordQuizResult,
  saveStudyNote,
  saveTheme,
  toggleBookmark,
} from './utils/storage';
import { LibraryView } from './components/LibraryView';
import { DiagnosticViewer } from './components/DiagnosticViewer';
import { SimulatorsView } from './components/SimulatorsView';
import { CasesView } from './components/CasesView';
import { QuizView } from './components/QuizView';
import { UsTopicView } from './components/topics/UsTopicView';
import { CtTopicView } from './components/topics/CtTopicView';
import { MriTopicView } from './components/topics/MriTopicView';
import { AngioTopicView } from './components/topics/AngioTopicView';
import { XrayTopicView } from './components/topics/XrayTopicView';
import { AbdomenAtlasView } from './components/topics/AbdomenAtlasView';

const NAV_ITEMS: Array<{ id: ActiveRoute; label: string }> = [
  { id: 'us', label: 'US' },
  { id: 'ct', label: 'CT' },
  { id: 'mri', label: 'MRI' },
  { id: 'angio', label: 'Angio' },
  { id: 'xray', label: 'X-Ray' },
  { id: 'cases', label: 'Cases' },
];

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('library');
  const [activeStudyId, setActiveStudyId] = useState<string>(STUDIES[0].id);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => loadTheme());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [notes, setNotes] = useState<Record<string, string>>(() => loadStudyNotes());
  const [completedCases, setCompletedCases] = useState<string[]>(() => loadCompletedCases());
  const [quizProgress, setQuizProgress] = useState(() => loadQuizProgress());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const masteredQuestionsCount = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => (quizProgress[q.id]?.repetitions ?? 0) >= 1).length,
    [quizProgress]
  );

  const handleOpenStudy = (studyId: string) => {
    setActiveStudyId(studyId);
    const target = STUDIES.find((s) => s.id === studyId);
    if (target?.modality === 'Ultrasound') {
      setRoute('us');
    } else if (target?.modality === 'CT') {
      setRoute('ct');
    } else if (target?.modality === 'MRI') {
      setRoute('mri');
    } else if (target?.modality === 'Angiography') {
      setRoute('angio');
    } else {
      setRoute('viewer');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: ActiveRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookmark = (studyId: string) => {
    setBookmarks(toggleBookmark(studyId));
  };

  const handleSaveNote = (studyId: string, note: string) => {
    setNotes(saveStudyNote(studyId, note));
  };

  const handleCompleteCase = (caseId: string) => {
    setCompletedCases(markCaseCompleted(caseId));
  };

  const handleRecordQuiz = (questionId: string, wasCorrect: boolean) => {
    setQuizProgress(recordQuizResult(questionId, wasCorrect));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#090C11] dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-slate-50/95 dark:bg-[#090C11]/95 backdrop-blur border-b border-slate-200 dark:border-[#1A222E]">
        <div className="max-w-[1600px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => handleNavigate('library')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            DigiRad
          </button>

          {/* Zone 2: 5 concise single-line modality & case links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-cyan-700 dark:text-cyan-400 border-cyan-600 dark:border-cyan-400'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleNavigate('quiz')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip (compact, single-line) */}
      <nav className="md:hidden flex items-center gap-1 overflow-x-auto px-3 py-2 border-b border-slate-200 dark:border-[#1A222E] bg-slate-50 dark:bg-[#090C11]">
        <button
          onClick={() => handleNavigate('library')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            route === 'library'
              ? 'bg-cyan-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Atlas
        </button>
        {NAV_ITEMS.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1">
        {route === 'library' && (
          <LibraryView
            studies={STUDIES}
            bookmarks={bookmarks}
            completedCasesCount={completedCases.length}
            totalCasesCount={CLINICAL_CASES.length}
            masteredQuestionsCount={masteredQuestionsCount}
            totalQuestionsCount={QUIZ_QUESTIONS.length}
            onOpenStudy={handleOpenStudy}
            onToggleBookmark={handleToggleBookmark}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'us' && (
          <UsTopicView
            studies={STUDIES}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'ct' && (
          <CtTopicView
            studies={STUDIES}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'mri' && (
          <MriTopicView
            studies={STUDIES}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'angio' && (
          <AngioTopicView
            studies={STUDIES}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'xray' && (
          <XrayTopicView
            studies={STUDIES}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'abdomen' && <AbdomenAtlasView />}

        {route === 'viewer' && (
          <DiagnosticViewer
            studies={STUDIES}
            activeStudyId={activeStudyId}
            onSelectStudy={setActiveStudyId}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            notes={notes}
            onSaveNote={handleSaveNote}
          />
        )}

        {route === 'simulators' && <SimulatorsView />}

        {route === 'cases' && (
          <CasesView
            cases={CLINICAL_CASES}
            studies={STUDIES}
            completedCases={completedCases}
            onCompleteCase={handleCompleteCase}
            onOpenStudyInViewer={handleOpenStudy}
          />
        )}

        {route === 'quiz' && (
          <QuizView
            questions={QUIZ_QUESTIONS}
            studies={STUDIES}
            progress={quizProgress}
            onRecordAnswer={handleRecordQuiz}
          />
        )}
      </main>

      {/* Quiet Footer with Theme Switch */}
      <footer className="border-t border-slate-200 dark:border-[#1A222E] mt-12">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="text-center sm:text-left">
            DigiRad · Educational radiology simulator for learning anatomy and imaging — not for clinical diagnosis.
          </div>

          <button
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141B26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{theme === 'dark' ? 'Light Reading Mode' : 'Dark Reading Room'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
