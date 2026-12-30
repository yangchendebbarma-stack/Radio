import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  Stethoscope,
  Scan,
  ClipboardCheck,
  Columns2,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { ClinicalCase, Study } from '../types';

interface CasesViewProps {
  cases: ClinicalCase[];
  studies: Study[];
  completedCases: string[];
  onCompleteCase: (caseId: string) => void;
  onOpenStudyInViewer: (studyId: string) => void;
}

type CaseStep = 0 | 1 | 2 | 3 | 4;

const STEP_LABELS = [
  { id: 0 as CaseStep, label: 'Presentation', Icon: Stethoscope },
  { id: 1 as CaseStep, label: 'Lab Panel', Icon: FlaskConical },
  { id: 2 as CaseStep, label: 'Imaging', Icon: Scan },
  { id: 3 as CaseStep, label: 'Decision', Icon: AlertCircle },
  { id: 4 as CaseStep, label: 'Report', Icon: ClipboardCheck },
];

export const CasesView: React.FC<CasesViewProps> = ({
  cases,
  studies,
  completedCases,
  onCompleteCase,
  onOpenStudyInViewer,
}) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(cases[0].id);
  const [step, setStep] = useState<CaseStep>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<'pathology' | 'side-by-side' | 'normal'>('side-by-side');
  const [showFindings, setShowFindings] = useState(true);
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? cases[0],
    [cases, activeCaseId]
  );

  const linkedStudy = useMemo(
    () => studies.find((s) => s.id === activeCase.studyId) ?? studies[0],
    [studies, activeCase.studyId]
  );

  const normalImageUrl = activeCase.normalImageOverrideUrl ?? linkedStudy.imageUrl ?? '';
  const normalImageLabel = activeCase.normalImageOverrideLabel ?? `${linkedStudy.title} (Normal Baseline)`;
  const activeFinding =
    activeCase.pathologyFindings.find((f) => f.id === activeFindingId) ??
    activeCase.pathologyFindings[0] ??
    null;

  const chosenOption = activeCase.options.find((o) => o.id === selectedOptionId) ?? null;

  const selectCase = (caseId: string) => {
    setActiveCaseId(caseId);
    setStep(0);
    setSelectedOptionId(null);
    setActiveFindingId(null);
    setCompareMode('side-by-side');
  };

  const handleChooseOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    const opt = activeCase.options.find((o) => o.id === optionId);
    if (opt?.isCorrect) {
      onCompleteCase(activeCase.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="border-b border-slate-200 dark:border-[#1C2430] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
            Clinical Case Walkthroughs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Progress from chief complaint and laboratory workup through live imaging interpretation to the final report.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          Completed: {completedCases.length} / {cases.length} cases
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case List Sidebar */}
        <aside className="lg:col-span-4 space-y-2.5">
          {cases.map((c) => {
            const isSelected = c.id === activeCase.id;
            const isDone = completedCases.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => selectCase(c.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500/60 dark:border-cyan-400/60'
                    : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] hover:border-slate-300 dark:hover:border-[#2B3749]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">{c.specialty}</span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                  {c.title}
                </div>
                <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400 mt-1 truncate">
                  {c.pathologyLabel}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {c.patientSummary} · {c.difficulty}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Case Stage */}
        <section className="lg:col-span-8 space-y-5">
          {/* Step Progress Bar */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#121822] overflow-x-auto">
            {STEP_LABELS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setStep(id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  step === id
                    ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-6 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-5">
            {step === 0 && (
              <>
                <div className="space-y-1">
                  <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
                    {activeCase.patientSummary}
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                    {activeCase.chiefComplaint}
                  </h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeCase.history}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100 dark:border-[#1C2430]">
                  {activeCase.vitals.map((v) => (
                    <div key={v.label}>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{v.label}</div>
                      <div className="text-lg font-mono font-semibold text-slate-900 dark:text-slate-50 tabular-nums mt-0.5">
                        {v.value}{' '}
                        <span className="text-xs font-normal text-slate-400">{v.unit}</span>
                      </div>
                      <div
                        className={`text-[11px] font-medium mt-0.5 ${
                          v.flag === 'Normal'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {v.flag === 'Normal' ? '● Normal' : `▲ ${v.flag}`}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Laboratory Results
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Evaluate key biomarkers before inspecting diagnostic imaging.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#1E2735] text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 font-medium">Assay</th>
                        <th className="py-2.5 font-medium">Result</th>
                        <th className="py-2.5 font-medium">Reference</th>
                        <th className="py-2.5 font-medium text-right">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1A222E]">
                      {activeCase.labs.map((lab) => (
                        <tr key={lab.name}>
                          <td className="py-3 font-medium text-slate-900 dark:text-slate-100">
                            {lab.name}
                          </td>
                          <td className="py-3 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                            {lab.value}{' '}
                            <span className="text-slate-400">{lab.unit}</span>
                          </td>
                          <td className="py-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {lab.reference}
                          </td>
                          <td
                            className={`py-3 text-right font-medium ${
                              lab.flag === 'Critical'
                                ? 'text-rose-600 dark:text-rose-400'
                                : lab.flag === 'Elevated' || lab.flag === 'Low'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {lab.flag === 'Normal'
                              ? '● Normal'
                              : lab.flag === 'Critical'
                              ? '✖ Critical'
                              : `▲ ${lab.flag}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                      Pathology · {activeCase.pathologyLabel}
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
                      {linkedStudy.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {activeCase.imagingPrompt}
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenStudyInViewer(linkedStudy.id)}
                    className="text-xs font-medium text-cyan-700 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Full Viewer →
                  </button>
                </div>

                {/* Comparison Mode Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#121822]">
                    {[
                      { id: 'side-by-side' as const, label: 'Side-by-Side', Icon: Columns2 },
                      { id: 'pathology' as const, label: 'Pathologic Scan' },
                      { id: 'normal' as const, label: 'Normal Baseline' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setCompareMode(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          compareMode === tab.id
                            ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {tab.Icon && <tab.Icon className="w-3.5 h-3.5" />}
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {compareMode !== 'normal' && (
                    <button
                      onClick={() => setShowFindings((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                    >
                      {showFindings ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{showFindings ? 'Hide Findings' : 'Show Findings'}</span>
                    </button>
                  )}
                </div>

                {/* Real Scan Comparison Grid */}
                <div
                  className={
                    compareMode === 'side-by-side'
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                      : 'max-w-md mx-auto'
                  }
                >
                  {(compareMode === 'side-by-side' || compareMode === 'normal') && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                        Normal Baseline · {normalImageLabel}
                      </div>
                      <div className="relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735]">
                        <div className={`relative w-full ${linkedStudy.aspectClass}`}>
                          <img
                            src={normalImageUrl}
                            alt={normalImageLabel}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className="w-full h-full object-contain select-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {(compareMode === 'side-by-side' || compareMode === 'pathology') && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                        Pathologic · {activeCase.pathologyLabel}
                      </div>
                      <div className="relative rounded-xl overflow-hidden bg-black border border-amber-500/60 dark:border-amber-500/50">
                        <div className={`relative w-full ${linkedStudy.aspectClass}`}>
                          <img
                            src={activeCase.pathologyImageUrl}
                            alt={activeCase.pathologyLabel}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className="w-full h-full object-contain select-none"
                          />
                          {showFindings &&
                            activeCase.pathologyFindings.map((f, idx) => {
                              const isPicked = activeFinding?.id === f.id;
                              return (
                                <button
                                  key={f.id}
                                  onClick={() => setActiveFindingId(f.id)}
                                  style={{ left: `${f.x}%`, top: `${f.y}%` }}
                                  title={f.label}
                                  aria-label={f.label}
                                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center font-mono text-[10px] font-semibold transition-transform cursor-pointer ${
                                    isPicked
                                      ? 'w-11 h-11 border-amber-300 bg-amber-400/25 text-amber-100 scale-105 z-20'
                                      : 'w-9 h-9 border-dashed border-amber-400/90 bg-amber-500/15 text-amber-200 hover:scale-110 z-10'
                                  }`}
                                >
                                  {idx + 1}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Finding Callout Selector & Detail */}
                {compareMode !== 'normal' && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {activeCase.pathologyFindings.map((f, idx) => (
                        <button
                          key={f.id}
                          onClick={() => setActiveFindingId(f.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            activeFinding?.id === f.id
                              ? 'bg-amber-600 border-amber-600 text-white'
                              : 'bg-white/80 dark:bg-[#10151D] border-amber-300/70 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                          }`}
                        >
                          {idx + 1}. {f.label}
                        </button>
                      ))}
                    </div>
                    {activeFinding && (
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {activeFinding.note}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {activeCase.question}
                </h2>
                <div className="space-y-2.5">
                  {activeCase.options.map((opt) => {
                    const isPicked = selectedOptionId === opt.id;
                    let borderClass =
                      'border-slate-200 dark:border-[#232D3D] hover:border-cyan-500/60';
                    if (isPicked) {
                      borderClass = opt.isCorrect
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-rose-500 bg-rose-500/10';
                    }
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleChooseOption(opt.id)}
                        className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors cursor-pointer ${borderClass}`}
                      >
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {opt.label}
                        </div>
                        {isPicked && (
                          <div
                            className={`text-xs mt-1.5 leading-relaxed ${
                              opt.isCorrect
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {opt.rationale}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                    Structured Radiology Impression
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    {activeCase.finalReport.impression}
                  </h2>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Recommended Management Steps
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeCase.finalReport.nextSteps.map((n, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-cyan-600 dark:text-cyan-400">{i + 1}.</span>
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-[#1C2430] space-y-2">
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Key Clinical Takeaways
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeCase.finalReport.takeaways.map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Step Footer Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-[#1C2430]">
              <button
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1) as CaseStep)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {step < 4 ? (
                <button
                  onClick={() => {
                    if (step === 3 && chosenOption?.isCorrect) {
                      onCompleteCase(activeCase.id);
                    }
                    setStep((s) => Math.min(4, s + 1) as CaseStep);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    onCompleteCase(activeCase.id);
                    const nextIdx = (cases.findIndex((c) => c.id === activeCase.id) + 1) % cases.length;
                    selectCase(cases[nextIdx].id);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Complete &amp; Next Case</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
