import type { QuizProgressRecord } from '../types';

const STORAGE_KEYS = {
  notes: 'digirad_study_notes_v1',
  bookmarks: 'digirad_bookmarks_v1',
  completedCases: 'digirad_completed_cases_v1',
  quizProgress: 'digirad_quiz_progress_v1',
  theme: 'digirad_theme_v1',
};

export function loadStudyNotes(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notes);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveStudyNote(studyId: string, note: string): Record<string, string> {
  const current = loadStudyNotes();
  const next = { ...current, [studyId]: note };
  try {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bookmarks);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(studyId: string): string[] {
  const current = loadBookmarks();
  const next = current.includes(studyId)
    ? current.filter((id) => id !== studyId)
    : [...current, studyId];
  try {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadCompletedCases(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.completedCases);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markCaseCompleted(caseId: string): string[] {
  const current = loadCompletedCases();
  if (current.includes(caseId)) return current;
  const next = [...current, caseId];
  try {
    localStorage.setItem(STORAGE_KEYS.completedCases, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadQuizProgress(): Record<string, QuizProgressRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.quizProgress);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Simple SM-2 style spaced repetition update */
export function recordQuizResult(
  questionId: string,
  wasCorrect: boolean
): Record<string, QuizProgressRecord> {
  const current = loadQuizProgress();
  const now = Date.now();
  const existing: QuizProgressRecord = current[questionId] ?? {
    questionId,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lastReviewed: now,
    nextDue: now,
    correctCount: 0,
    incorrectCount: 0,
  };

  let intervalDays = existing.intervalDays;
  let repetitions = existing.repetitions;
  let ease = existing.ease;

  if (wasCorrect) {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * ease);
    repetitions += 1;
    ease = Math.min(3.0, ease + 0.1);
  } else {
    repetitions = 0;
    intervalDays = 0.01; // review soon (~15 minutes)
    ease = Math.max(1.3, ease - 0.2);
  }

  const next: Record<string, QuizProgressRecord> = {
    ...current,
    [questionId]: {
      questionId,
      ease,
      intervalDays,
      repetitions,
      lastReviewed: now,
      nextDue: now + intervalDays * 24 * 60 * 60 * 1000,
      correctCount: existing.correctCount + (wasCorrect ? 1 : 0),
      incorrectCount: existing.incorrectCount + (wasCorrect ? 0 : 1),
    },
  };

  try {
    localStorage.setItem(STORAGE_KEYS.quizProgress, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // ignore
  }
}
