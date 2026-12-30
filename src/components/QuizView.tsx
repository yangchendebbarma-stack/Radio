import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, Target } from 'lucide-react';
import type { ImagingModality, QuizProgressRecord, QuizQuestion, Study } from '../types';
import { StudyPreviewVisual } from './StudyPreviewVisual';

interface QuizViewProps {
  questions: QuizQuestion[];
  studies: Study[];
  progress: Record<string, QuizProgressRecord>;
  onRecordAnswer: (questionId: string, wasCorrect: boolean) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  studies,
  progress,
  onRecordAnswer,
}) => {
  const [modalityFilter, setModalityFilter] = useState<ImagingModality | 'All' | 'Due'>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [clickedPoint, setClickedPoint] = useState<{ x: number; y: number } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [sessionStreak, setSessionStreak] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return questions.filter((q) => {
      const rec = progress[q.id];
      return !rec || rec.nextDue <= now;
    }).length;
  }, [questions, progress]);

  const masteredCount = useMemo(() => {
    return questions.filter((q) => (progress[q.id]?.repetitions ?? 0) >= 1).length;
  }, [questions, progress]);

  const filteredQuestions = useMemo(() => {
    if (modalityFilter === 'All') return questions;
    if (modalityFilter === 'Due') {
      const now = Date.now();
      return questions.filter((q) => {
        const rec = progress[q.id];
        return !rec || rec.nextDue <= now;
      });
    }
    return questions.filter((q) => q.modality === modalityFilter);
  }, [questions, modalityFilter, progress]);

  const activeQuestion = filteredQuestions[currentIndex % Math.max(1, filteredQuestions.length)];
  const activeStudy = useMemo(
    () => studies.find((s) => s.id === activeQuestion?.studyId) ?? studies[0],
    [studies, activeQuestion]
  );

  const targetStructure = useMemo(
    () => activeStudy.structures.find((s) => s.id === activeQuestion?.targetStructureId),
    [activeStudy, activeQuestion]
  );

  const resetQuestionState = () => {
    setSelectedOption(null);
    setClickedPoint(null);
    setSubmitted(false);
    setWasCorrect(null);
  };

  const handleFilterChange = (next: ImagingModality | 'All' | 'Due') => {
    setModalityFilter(next);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const handleOptionSelect = (option: string) => {
    if (submitted || !activeQuestion) return;
    setSelectedOption(option);
    const ok = option === activeQuestion.correctAnswer;
    setSubmitted(true);
    setWasCorrect(ok);
    setSessionStreak((s) => (ok ? s + 1 : 0));
    onRecordAnswer(activeQuestion.id, ok);
  };

  const handleImageClick = (e: React.MouseEvent) => {
    if (submitted || !activeQuestion || activeQuestion.type !== 'pinpoint') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setClickedPoint({ x, y });

    const dist = Math.hypot(x - (activeQuestion.targetX ?? 50), y - (activeQuestion.targetY ?? 50));
    const ok = dist <= (activeQuestion.toleranceRadius ?? 10);
    setSubmitted(true);
    setWasCorrect(ok);
    setSessionStreak((s) => (ok ? s + 1 : 0));
    onRecordAnswer(activeQuestion.id, ok);
  };

  const handleNext = () => {
    setCurrentIndex((i) => (i + 1) % filteredQuestions.length);
    resetQuestionState();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header & Spaced-Repetition Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
            Repetition Quiz &amp; Anatomy Pinpoint
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Practice active recall by identifying structures, clicking landmarks directly on scans, and answering clinical checks.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs tabular-nums">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Due Now</div>
            <div className="text-lg font-mono font-semibold text-slate-900 dark:text-slate-50">
              {dueCount}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Mastered</div>
            <div className="text-lg font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {masteredCount}/{questions.length}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Streak</div>
            <div className="text-lg font-mono font-semibold text-cyan-600 dark:text-cyan-400">
              {sessionStreak}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', 'Due', 'MRI', 'CT', 'X-Ray'] as const).map((f) => (
          <button
            key={f}
            onClick={() => handleFilterChange(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              modalityFilter === f
                ? 'bg-cyan-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-[#141B26]'
            }`}
          >
            {f === 'Due' ? `Due for Review (${dueCount})` : f}
          </button>
        ))}
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="p-14 text-center rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-base font-semibold text-slate-900 dark:text-slate-50">
            All due cards reviewed.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch to &ldquo;All&rdquo; to keep practicing across modalities.
          </p>
          <button
            onClick={() => handleFilterChange('All')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer"
          >
            Practice All Questions
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Scan Stage */}
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] p-3 flex items-center justify-center">
              <div
                ref={stageRef}
                onClick={handleImageClick}
                className={`relative w-full max-w-[460px] ${activeStudy.aspectClass} ${
                  activeQuestion.type === 'pinpoint' && !submitted
                    ? 'cursor-crosshair'
                    : 'cursor-default'
                }`}
              >
                <StudyPreviewVisual study={activeStudy} />

                {/* Highlight marker for Identify / Interpretation questions */}
                {activeQuestion.type !== 'pinpoint' && targetStructure && (
                  <div
                    style={{ left: `${targetStructure.x}%`, top: `${targetStructure.y}%` }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-cyan-400 bg-cyan-400/20 flex items-center justify-center"
                  >
                    <div className="w-2 h-2 rounded-full bg-cyan-300" />
                  </div>
                )}

                {/* User click & ground-truth target for Pinpoint questions */}
                {activeQuestion.type === 'pinpoint' && submitted && (
                  <>
                    <div
                      style={{
                        left: `${activeQuestion.targetX}%`,
                        top: `${activeQuestion.targetY}%`,
                        width: `${(activeQuestion.toleranceRadius ?? 10) * 2}%`,
                        height: `${(activeQuestion.toleranceRadius ?? 10) * 2}%`,
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-400 bg-emerald-400/15"
                    />
                    {clickedPoint && (
                      <div
                        style={{ left: `${clickedPoint.x}%`, top: `${clickedPoint.y}%` }}
                        className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white ${
                          wasCorrect ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                {activeStudy.title} · {activeQuestion.modality}
              </span>
              <span>
                Question {currentIndex + 1} / {filteredQuestions.length}
              </span>
            </div>
          </div>

          {/* Prompt & Options */}
          <div className="lg:col-span-6 p-6 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-5">
            <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
              {activeQuestion.type === 'pinpoint'
                ? 'Interactive Pinpoint Task'
                : activeQuestion.type === 'identify'
                ? 'Anatomy Identification'
                : 'Diagnostic Interpretation'}{' '}
              · {activeQuestion.region}
            </div>

            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {activeQuestion.prompt}
            </h2>

            {activeQuestion.type === 'pinpoint' ? (
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                <Target className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span>
                  {submitted
                    ? wasCorrect
                      ? `Spot on! You pinpointed the ${activeQuestion.correctAnswer}.`
                      : `Target zone highlighted in green — that structure is the ${activeQuestion.correctAnswer}.`
                    : 'Click directly on the anatomical structure in the scan image on the left.'}
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeQuestion.options?.map((opt) => {
                  const isCorrectOpt = opt === activeQuestion.correctAnswer;
                  const isSelected = selectedOption === opt;
                  let styles =
                    'border-slate-200 dark:border-[#232D3D] hover:border-cyan-500/60 text-slate-800 dark:text-slate-200';
                  if (submitted) {
                    if (isCorrectOpt) {
                      styles = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200';
                    } else if (isSelected) {
                      styles = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200';
                    } else {
                      styles = 'border-slate-200 dark:border-[#1C2430] opacity-55 text-slate-600 dark:text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      disabled={submitted}
                      onClick={() => handleOptionSelect(opt)}
                      className={`w-full text-left px-4 py-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${styles}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {submitted && (
              <div
                className={`p-4 rounded-lg border space-y-2 text-xs leading-relaxed ${
                  wasCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-100'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-900 dark:text-rose-100'
                }`}
              >
                <div className="font-semibold flex items-center gap-1.5">
                  {wasCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Correct — scheduled for next review interval
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" /> Review soon — {activeQuestion.correctAnswer}
                    </>
                  )}
                </div>
                <p>{activeQuestion.explanation}</p>
                <p className="opacity-85">
                  <strong>Teaching pearl:</strong> {activeQuestion.pearl}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-[#1C2430]">
              <button
                onClick={resetQuestionState}
                className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry
              </button>

              <button
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
              >
                <span>Next Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
