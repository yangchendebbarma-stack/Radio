import React, { useMemo, useState } from 'react';
import { Bookmark, Search, ArrowRight, Activity, Layers, BookOpen } from 'lucide-react';
import type { DisciplineTrack, ImagingModality, Study } from '../types';
import { StudyPreviewVisual } from './StudyPreviewVisual';

interface LibraryViewProps {
  studies: Study[];
  bookmarks: string[];
  completedCasesCount: number;
  totalCasesCount: number;
  masteredQuestionsCount: number;
  totalQuestionsCount: number;
  onOpenStudy: (studyId: string) => void;
  onToggleBookmark: (studyId: string) => void;
  onNavigate: (
    route: 'us' | 'ct' | 'mri' | 'angio' | 'xray' | 'abdomen' | 'viewer' | 'simulators' | 'cases' | 'quiz'
  ) => void;
}

const MODALITIES: Array<ImagingModality | 'All'> = [
  'All',
  'CT',
  'MRI',
  'X-Ray',
  'Ultrasound',
  'Angiography',
];

const TRACKS: Array<{ id: DisciplineTrack | 'all'; label: string }> = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'human', label: 'Human Medicine' },
  { id: 'veterinary', label: 'Veterinary' },
  { id: 'dentistry', label: 'Dentistry' },
];

export const LibraryView: React.FC<LibraryViewProps> = ({
  studies,
  bookmarks,
  completedCasesCount,
  totalCasesCount,
  masteredQuestionsCount,
  totalQuestionsCount,
  onOpenStudy,
  onToggleBookmark,
  onNavigate,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<DisciplineTrack | 'all'>('all');
  const [selectedModality, setSelectedModality] = useState<ImagingModality | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const filteredStudies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studies.filter((study) => {
      if (selectedTrack !== 'all' && study.track !== selectedTrack) return false;
      if (selectedModality !== 'All' && study.modality !== selectedModality) return false;
      if (onlyBookmarked && !bookmarks.includes(study.id)) return false;
      if (q) {
        const hay = `${study.title} ${study.subtitle} ${study.region} ${study.modality} ${study.structures.map((s) => s.name).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [studies, selectedTrack, selectedModality, searchQuery, onlyBookmarked, bookmarks]);

  const flagshipStudy = studies[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Focused Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-slate-200 dark:border-[#1C2430] pb-10">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
            Interactive Radiology Atlas · Simulators · Clinical Cases
          </div>
          <h1
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 max-w-2xl"
            style={{ textWrap: 'balance' }}
          >
            Learn diagnostic anatomy on authentic medical imaging
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
            Inspect labeled CT, MRI, X-ray, ultrasound, and angiographic studies with window/level
            controls and millimeter calipers. Practice virtual probe sweeps, rotate a coronary C-arm,
            and solve step-by-step patient cases.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onOpenStudy(flagshipStudy.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Diagnostic Viewer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('simulators')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-[#263142] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#141B26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Launch Simulators</span>
            </button>
          </div>
        </div>

        {/* Hero Visual Anchor */}
        <div className="lg:col-span-5">
          <button
            onClick={() => onOpenStudy(flagshipStudy.id)}
            className="group relative w-full h-full min-h-[260px] lg:min-h-[320px] rounded-xl overflow-hidden bg-black border border-slate-200 dark:border-[#1E2735] text-left block cursor-pointer"
          >
            <StudyPreviewVisual study={flagshipStudy} className="lg:h-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5">
              <div className="text-xs font-mono text-cyan-300 tabular-nums">
                {flagshipStudy.modality} · {flagshipStudy.plane} · {flagshipStudy.structures.length} Labeled Structures
              </div>
              <div className="text-base font-semibold text-white mt-1 flex items-center justify-between gap-2">
                <span>{flagshipStudy.title}</span>
                <ArrowRight className="w-4 h-4 text-cyan-300 transition-transform duration-150 group-hover:translate-x-1 shrink-0" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Dedicated Modality Topics Strip (US · CT · MRI · Angio) */}
      <section className="space-y-4 border-b border-slate-200 dark:border-[#1C2430] pb-8">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Modality Topics &amp; Physics Controls
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Launch dedicated interactive consoles
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              id: 'us' as const,
              title: 'US — Ultrasound',
              desc: 'Live probe sweep, Abdomen, Obstetrics, Echo, Gain, Depth, TGC & Doppler.',
              meta: '7 Normal · 13 Abnormal Loops',
            },
            {
              id: 'ct' as const,
              title: 'CT — Tomography',
              desc: 'Window Width/Level (HU), 4-slice cine loop, 8 abdominal CT pathologies.',
              meta: 'Abdomen · SBO · Free Air · HCC',
            },
            {
              id: 'mri' as const,
              title: 'MRI & MRCP — Resonance',
              desc: 'T1, T2, FLAIR, PD & STIR sequences, liver hemangioma & CBD stone.',
              meta: 'Abdomen · Brain · Knee · Spine',
            },
            {
              id: 'xray' as const,
              title: 'X-Ray — Chest & Abdomen',
              desc: 'Normal & abnormal CXR (PTX, pneumonia, CHF, nodule) plus AXR (SBO, volvulus).',
              meta: '3 Normal · 9 Abnormal Films',
            },
            {
              id: 'angio' as const,
              title: 'Angio — Angiography',
              desc: '3D C-Arm angles, contrast bolus, DSA invert, FPS & CAD stenosis overlay.',
              meta: 'Normal · LAD · RCA Occlusion',
            },
            {
              id: 'abdomen' as const,
              title: 'Abdomen Abnormalities Atlas',
              desc: 'Browse all 22 abdominal pathologies across US, CT, MRI/MRCP & X-Ray with Compare Normal.',
              meta: '22 Abdominal Pathologies',
            },
          ].map((topic) => (
            <button
              key={topic.id}
              onClick={() => onNavigate(topic.id)}
              className="group text-left p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] hover:border-cyan-500/70 transition-colors flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-50 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    {topic.title}
                  </span>
                  <ArrowRight className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {topic.desc}
                </p>
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {topic.meta}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Full-Width Quantitative Study Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-slate-200 dark:border-[#1C2430] pb-8">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Imaging Studies</div>
          <div className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-50 tabular-nums mt-1">
            {studies.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            CT · MRI · X-Ray · Echo · Angio
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Interactive Simulators</div>
          <button
            onClick={() => onNavigate('simulators')}
            className="text-left group cursor-pointer"
          >
            <div className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-50 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors tabular-nums mt-1">
              3
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ultrasound · C-Arm · Arthroscopy
            </div>
          </button>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Clinical Cases Completed</div>
          <button
            onClick={() => onNavigate('cases')}
            className="text-left group cursor-pointer"
          >
            <div className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-50 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors tabular-nums mt-1">
              {completedCasesCount}/{totalCasesCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              History, labs &amp; imaging workup
            </div>
          </button>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Quiz Cards Mastered</div>
          <button
            onClick={() => onNavigate('quiz')}
            className="text-left group cursor-pointer"
          >
            <div className="text-2xl font-mono font-semibold text-slate-900 dark:text-slate-50 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors tabular-nums mt-1">
              {masteredQuestionsCount}/{totalQuestionsCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Spaced-repetition tracking
            </div>
          </button>
        </div>
      </section>

      {/* Filter Toolbar & Study Library */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Discipline Track Segmented Control */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#121822] overflow-x-auto">
            {TRACKS.map((track) => (
              <button
                key={track.id}
                onClick={() => setSelectedTrack(track.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTrack === track.id
                    ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {track.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organs, scans, regions..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
            </div>

            <button
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyBookmarked
                  ? 'border-cyan-600 dark:border-cyan-400 text-cyan-700 dark:text-cyan-300 bg-cyan-500/10'
                  : 'border-slate-200 dark:border-[#1E2735] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141B26]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={onlyBookmarked ? 'currentColor' : 'none'} />
              <span>Saved ({bookmarks.length})</span>
            </button>
          </div>
        </div>

        {/* Modality Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {MODALITIES.map((mod) => {
            const active = selectedModality === mod;
            return (
              <button
                key={mod}
                onClick={() => setSelectedModality(mod)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-[#141B26]'
                }`}
              >
                {mod}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0 pl-4">
            {filteredStudies.length} {filteredStudies.length === 1 ? 'study' : 'studies'}
          </span>
        </div>

        {/* Study Grid */}
        {filteredStudies.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-slate-200 dark:border-[#1C2430] bg-white dark:bg-[#10151D]">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No studies match those filters.
            </p>
            <button
              onClick={() => {
                setSelectedTrack('all');
                setSelectedModality('All');
                setSearchQuery('');
                setOnlyBookmarked(false);
              }}
              className="mt-3 text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudies.map((study) => {
              const isSaved = bookmarks.includes(study.id);
              return (
                <article
                  key={study.id}
                  className="group flex flex-col rounded-xl overflow-hidden bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] hover:border-cyan-500/60 transition-colors"
                >
                  <button
                    onClick={() => onOpenStudy(study.id)}
                    className="relative aspect-[4/3] w-full bg-black overflow-hidden text-left block cursor-pointer"
                  >
                    <StudyPreviewVisual
                      study={study}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate font-mono">
                          {study.modality} · {study.plane} · {study.sliceCount}{' '}
                          {study.sliceCount === 1 ? 'view' : 'slices'}
                        </span>
                        <button
                          onClick={() => onToggleBookmark(study.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark study'}
                          className={`p-1 -m-1 rounded transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-cyan-600 dark:text-cyan-400'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 mt-1.5 leading-snug">
                        <button
                          onClick={() => onOpenStudy(study.id)}
                          className="text-left hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                        >
                          {study.title}
                        </button>
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {study.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-[#1A222E] text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {study.region} · {study.difficulty}
                      </span>
                      <button
                        onClick={() => onOpenStudy(study.id)}
                        className="font-medium text-cyan-700 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Specialty Simulators Quick Entry */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200 dark:border-[#1C2430]">
        <button
          onClick={() => onNavigate('simulators')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] hover:border-cyan-500/60 transition-colors cursor-pointer group"
        >
          <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-3">
            Ultrasound &amp; Echo Probe Lab
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Drag a virtual phased-array probe across cardiac, hepatic, renal, and carotid acoustic windows with gain, depth, and Doppler flow.
          </p>
        </button>

        <button
          onClick={() => onNavigate('simulators')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] hover:border-cyan-500/60 transition-colors cursor-pointer group"
        >
          <Layers className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-3">
            3D Coronary C-Arm &amp; Arthroscopy
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Rotate LAO/RAO and cranial/caudal angles, inject iodinated contrast, or explore knee and shoulder joint anatomy with a virtual scope.
          </p>
        </button>

        <button
          onClick={() => onNavigate('cases')}
          className="text-left p-5 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] hover:border-cyan-500/60 transition-colors cursor-pointer group"
        >
          <BookOpen className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-3">
            Clinical Case Walkthroughs
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Review patient vitals, lab panels, and imaging studies step-by-step from chief complaint to final radiology report.
          </p>
        </button>
      </section>
    </div>
  );
};
