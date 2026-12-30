import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Columns2,
  Crosshair,
  Eye,
  EyeOff,
  Move,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Snowflake,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Study } from '../../types';
import { RealCineViewport } from '../RealCineViewport';
import { CineLoopBar, type CineLoopMode } from '../CineLoopBar';
import { NormalAbnormalToggle } from '../NormalAbnormalToggle';
import { getPathologiesByModality, type AbnormalScanEntry } from '../../data/pathologies';

interface MriTopicViewProps {
  studies: Study[];
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (studyId: string, note: string) => void;
}

type MriSequence = 't2' | 't1' | 'flair' | 'pd' | 'stir';

const MRI_SEQUENCES: Array<{
  id: MriSequence;
  label: string;
  tr: number;
  te: number;
  fluidSignal: string;
  fatSignal: string;
  pearl: string;
}> = [
  {
    id: 't2',
    label: 'T2-Weighted',
    tr: 4200,
    te: 98,
    fluidSignal: 'Bright (Hyperintense)',
    fatSignal: 'Intermediate–Bright',
    pearl: 'Ideal for edema, CSF spaces, discs, and inflammatory pathology.',
  },
  {
    id: 't1',
    label: 'T1-Weighted',
    tr: 550,
    te: 14,
    fluidSignal: 'Dark (Hypointense)',
    fatSignal: 'Very Bright',
    pearl: 'Best for baseline anatomy, marrow fat, and post-contrast enhancement.',
  },
  {
    id: 'flair',
    label: 'FLAIR',
    tr: 6000,
    te: 110,
    fluidSignal: 'Suppressed Dark',
    fatSignal: 'Intermediate',
    pearl: 'Nulls free CSF so periventricular plaques and edema stand out sharply.',
  },
  {
    id: 'pd',
    label: 'PD Fat-Sat',
    tr: 2800,
    te: 34,
    fluidSignal: 'Bright',
    fatSignal: 'Suppressed Dark',
    pearl: 'Gold standard for knee/joint cartilage, meniscal tears, and ligaments.',
  },
  {
    id: 'stir',
    label: 'STIR',
    tr: 3600,
    te: 55,
    fluidSignal: 'Very Bright',
    fatSignal: 'Dark (Nulled)',
    pearl: 'Highly sensitive for bone marrow edema, occult fractures, and discitis.',
  },
];

export const MriTopicView: React.FC<MriTopicViewProps> = ({
  studies,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
}) => {
  const mriStudies = useMemo(() => studies.filter((s) => s.modality === 'MRI'), [studies]);
  const abnormalMriList = useMemo(() => getPathologiesByModality('MRI'), []);
  const [scanCondition, setScanCondition] = useState<'normal' | 'abnormal'>('normal');
  const [activeId, setActiveId] = useState(mriStudies[0]?.id ?? studies[0].id);
  const [activePathId, setActivePathId] = useState<string>(abnormalMriList[0]?.id ?? '');
  const [compareNormal, setCompareNormal] = useState(false);

  const study = useMemo(
    () => mriStudies.find((s) => s.id === activeId) ?? mriStudies[0],
    [mriStudies, activeId]
  );
  const activePathology = useMemo(
    () => abnormalMriList.find((p) => p.id === activePathId) ?? abnormalMriList[0],
    [abnormalMriList, activePathId]
  );
  const isAbnormal = scanCondition === 'abnormal' && !!activePathology;

  const cineFrames = isAbnormal ? [] : study.cineFrames ?? [];
  const hasRealCine = !isAbnormal && cineFrames.length > 1;
  const primaryFrameIdx = useMemo(
    () => Math.max(0, cineFrames.findIndex((f) => f.isPrimary)),
    [cineFrames]
  );

  const [sequence, setSequence] = useState<MriSequence>('t2');
  const [tr, setTr] = useState(4200);
  const [te, setTe] = useState(98);
  const [position, setPosition] = useState(primaryFrameIdx);
  const [playing, setPlaying] = useState(hasRealCine);
  const [isFrozen, setIsFrozen] = useState(false);
  const [cineSpeed, setCineSpeed] = useState(1);
  const [loopMode, setLoopMode] = useState<CineLoopMode>('bounce');
  const bounceDirRef = useRef<1 | -1>(1);

  const [overlayOpacity, setOverlayOpacity] = useState(85);
  const [showLabels, setShowLabels] = useState(true);
  const [showPathology, setShowPathology] = useState(false);

  const [tool, setTool] = useState<'inspect' | 'pan' | 'ruler'>('inspect');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [rulerPoints, setRulerPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [selectedId, setSelectedId] = useState<string>(study.structures[0]?.id ?? '');
  const [selectedFindingId, setSelectedFindingId] = useState<string>(
    activePathology?.findings[0]?.id ?? ''
  );
  const [noteDraft, setNoteDraft] = useState(notes[study.id] ?? '');
  const [savedFlag, setSavedFlag] = useState(false);

  const selectedFinding = isAbnormal
    ? activePathology.findings.find((f) => f.id === selectedFindingId) ??
      activePathology.findings[0]
    : null;

  const handleSelectPathology = (path: AbnormalScanEntry) => {
    setActivePathId(path.id);
    setSelectedFindingId(path.findings[0]?.id ?? '');
    if (path.mriSequence) selectSequence(path.mriSequence);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRulerPoints([]);
  };

  const handleConditionChange = (next: 'normal' | 'abnormal') => {
    setScanCondition(next);
    setCompareNormal(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRulerPoints([]);
    if (next === 'abnormal' && activePathology) {
      handleSelectPathology(activePathology);
    } else {
      selectSequence(study.id === 'knee-mri-sagittal' ? 'pd' : 't2');
      setPlaying((study.cineFrames ?? []).length > 1);
      setIsFrozen(false);
    }
  };

  // Preload all real slice images for instant zero-flicker cine playback
  useEffect(() => {
    cineFrames.forEach((f) => {
      const img = new Image();
      img.src = f.url;
    });
  }, [cineFrames]);

  useEffect(() => {
    const frames = study.cineFrames ?? [];
    const startIdx = Math.max(0, frames.findIndex((f) => f.isPrimary));
    setPosition(startIdx);
    bounceDirRef.current = 1;
    setPlaying(frames.length > 1);
    setIsFrozen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRulerPoints([]);
    setSelectedId(study.structures[0]?.id ?? '');
    setNoteDraft(notes[study.id] ?? '');
    setSavedFlag(false);
    if (study.id === 'knee-mri-sagittal') {
      selectSequence('pd');
    } else {
      selectSequence('t2');
    }
  }, [study.id]);

  // Smooth 60fps continuous cine loop across real sequential MRI slices
  useEffect(() => {
    if (!playing || isFrozen || !hasRealCine) return;
    let rafId = 0;
    let lastNow = performance.now();
    const maxPos = cineFrames.length - 1;
    const unitsPerSec = 0.72 * cineSpeed;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      setPosition((prev) => {
        if (loopMode === 'repeat') {
          const next = prev + dt * unitsPerSec;
          return next > maxPos ? 0 : next;
        }
        let next = prev + dt * unitsPerSec * bounceDirRef.current;
        if (next >= maxPos) {
          bounceDirRef.current = -1;
          next = maxPos - (next - maxPos);
        } else if (next <= 0) {
          bounceDirRef.current = 1;
          next = -next;
        }
        return Math.max(0, Math.min(maxPos, next));
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, isFrozen, hasRealCine, cineFrames.length, cineSpeed, loopMode]);

  // Spacebar shortcut toggles Freeze cleanly when not typing in notes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.code === 'Space' && hasRealCine) {
        e.preventDefault();
        setIsFrozen((f) => !f);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasRealCine]);

  const selectSequence = (seqId: MriSequence) => {
    setSequence(seqId);
    const meta = MRI_SEQUENCES.find((s) => s.id === seqId)!;
    setTr(meta.tr);
    setTe(meta.te);
  };

  // Visual signal-weighting modulation driven by active sequence, TR, and TE
  const filterCss = useMemo(() => {
    const teFactor = (te - 50) / 100; // -0.4 to +0.9
    const trFactor = (tr - 2500) / 3500; // -0.6 to +1.0
    const baseContrast = Math.round(108 + teFactor * 26);
    const baseBright = Math.round(100 + trFactor * 10);

    if (sequence === 't1') return `invert(0.86) brightness(${Math.round(baseBright * 0.96)}%) contrast(${Math.round(baseContrast * 1.18)}%)`;
    if (sequence === 'flair') return `brightness(${Math.round(baseBright * 0.88)}%) contrast(${Math.round(baseContrast * 1.32)}%)`;
    if (sequence === 'stir') return `invert(0.18) brightness(${Math.round(baseBright * 0.95)}%) contrast(${Math.round(baseContrast * 1.48)}%)`;
    if (sequence === 'pd') return `brightness(${Math.round(baseBright * 1.04)}%) contrast(${Math.round(baseContrast * 1.12)}%)`;
    return `brightness(${baseBright}%) contrast(${baseContrast}%)`;
  }, [sequence, tr, te]);

  const seqMeta = MRI_SEQUENCES.find((s) => s.id === sequence)!;
  const nearestIdx = hasRealCine
    ? Math.max(0, Math.min(cineFrames.length - 1, Math.round(position)))
    : 0;
  const activeFrame = hasRealCine ? cineFrames[nearestIdx] : null;
  const isAnnotatedFrame =
    !hasRealCine || Math.abs(position - primaryFrameIdx) < 0.35;
  const activeStructures = isAnnotatedFrame ? study.structures : [];
  const selected = study.structures.find((s) => s.id === selectedId) ?? null;
  const isSaved = bookmarks.includes(study.id);

  const getPct = (cx: number, cy: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return null;
    return {
      x: Math.max(0, Math.min(100, ((cx - r.left) / r.width) * 100)),
      y: Math.max(0, Math.min(100, ((cy - r.top) / r.height) * 100)),
    };
  };

  const measuredMm = useMemo(() => {
    if (rulerPoints.length < 2) return null;
    const dist = Math.hypot(rulerPoints[1].x - rulerPoints[0].x, rulerPoints[1].y - rulerPoints[0].y) * 5.12;
    return (dist * study.pixelSpacingMm).toFixed(1);
  }, [rulerPoints, study.pixelSpacingMm]);

  const shortName = (id: string) => {
    if (id === 'brain-mri-axial') return 'Brain Axial';
    if (id === 'knee-mri-sagittal') return 'Knee Sagittal';
    return 'Lumbar Spine';
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
            Magnetic Resonance Imaging · Sequence &amp; TR/TE Simulator
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            MRI Anatomy &amp; Sequence Lab
          </h1>
        </div>

        <NormalAbnormalToggle
          value={scanCondition}
          onChange={handleConditionChange}
          abnormalCount={abnormalMriList.length}
          normalLabel="Normal & Cine"
          abnormalLabel="Abnormal"
        />
      </div>

      {/* Study / Pathology Selector Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {isAbnormal
          ? abnormalMriList.map((p) => {
              const active = p.id === activePathology.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPathology(p)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                      : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-rose-500/50 hover:bg-rose-50/40 dark:hover:bg-rose-950/20'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {p.shortLabel}
                </button>
              );
            })
          : mriStudies.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeId === s.id
                    ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-[#161E2A]'
                }`}
              >
                {s.id === 'brain-mri-axial' ? 'Brain Axial (4-Slice Cine)' : shortName(s.id)}
              </button>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: MRI Sequence Weighting & TR/TE Physics Controls */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                Pulse Sequence
              </span>
              <button
                onClick={() => selectSequence('t2')}
                className="text-xs text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {MRI_SEQUENCES.map((seq) => (
                <button
                  key={seq.id}
                  onClick={() => selectSequence(seq.id)}
                  className={`px-2.5 py-2 text-[11px] font-medium rounded-md border transition-colors cursor-pointer text-left ${
                    sequence === seq.id
                      ? 'bg-cyan-600 border-cyan-600 text-white'
                      : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                >
                  {seq.label}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Fluid / CSF</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{seqMeta.fluidSignal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fat / Marrow</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{seqMeta.fatSignal}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 pt-1 leading-relaxed">{seqMeta.pearl}</p>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Repetition Time (TR)</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{tr} ms</span>
              </div>
              <input
                type="range"
                min={400}
                max={6000}
                step={50}
                value={tr}
                onChange={(e) => setTr(Number(e.target.value))}
                className="clinical-slider w-full"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Echo Time (TE)</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{te} ms</span>
              </div>
              <input
                type="range"
                min={10}
                max={140}
                step={2}
                value={te}
                onChange={(e) => setTe(Number(e.target.value))}
                className="clinical-slider w-full"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Label Opacity</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{overlayOpacity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={overlayOpacity}
                onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                className="clinical-slider w-full"
              />
            </label>

            {!isAbnormal && study.pathologies.length > 0 && (
              <button
                onClick={() => setShowPathology((v) => !v)}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                  showPathology
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{showPathology ? 'Hide Pathology Zones' : 'Pathology Watch Zones'}</span>
              </button>
            )}
          </div>
        </aside>

        {/* Center MRI Viewport */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
            <div className="flex items-center gap-1">
              {[
                { id: 'inspect' as const, label: 'Inspect', Icon: Crosshair },
                { id: 'pan' as const, label: 'Pan', Icon: Move },
                { id: 'ruler' as const, label: 'Ruler', Icon: Ruler },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTool(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    tool === id
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {isAbnormal && (
                <button
                  onClick={() => setCompareNormal((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border mr-1 cursor-pointer transition-colors ${
                    compareNormal
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  <span>Compare Normal</span>
                </button>
              )}
              {hasRealCine && (
                <button
                  onClick={() => setIsFrozen((f) => !f)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border mr-1 cursor-pointer transition-colors ${
                    isFrozen
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                  title="Freeze or Resume cine loop (Spacebar)"
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>{isFrozen ? 'Resume' : 'Freeze'}</span>
                </button>
              )}
              <button onClick={() => setShowLabels((v) => !v)} className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer">
                {showLabels ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))} className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums w-11 text-center text-slate-600 dark:text-slate-300">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom((z) => Math.min(3, z + 0.2))} className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggleBookmark(study.id)}
                className={`p-1.5 rounded-md cursor-pointer ${isSaved ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400'}`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {isAbnormal && compareNormal ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-black border border-slate-300 dark:border-[#1E2735] p-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-emerald-300 px-1">
                  NORMAL BASELINE · {activePathology.normalLabel}
                </div>
                <div className={`relative w-full ${activePathology.aspectClass} overflow-hidden rounded-lg bg-black`}>
                  <img
                    src={activePathology.normalUrl}
                    alt={activePathology.normalLabel}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    style={{ filter: filterCss }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-rose-300 px-1">
                  ABNORMAL · {activePathology.shortLabel}
                </div>
                <div className={`relative w-full ${activePathology.aspectClass} overflow-hidden rounded-lg bg-black`}>
                  <img
                    src={activePathology.imageUrl}
                    alt={activePathology.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    style={{ filter: filterCss }}
                  />
                  {showLabels &&
                    overlayOpacity > 0 &&
                    activePathology.findings.map((f, idx) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedFindingId(f.id)}
                        style={{ left: `${f.x}%`, top: `${f.y}%`, opacity: overlayOpacity / 100 }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                          selectedFinding?.id === f.id
                            ? 'w-7 h-7 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                            : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div
              onWheel={(e) => {
                if (!hasRealCine) return;
                e.preventDefault();
                setIsFrozen(true);
                setPosition((prev) =>
                  Math.max(0, Math.min(cineFrames.length - 1, prev + (e.deltaY > 0 ? 0.18 : -0.18)))
                );
              }}
              onMouseDown={(e) => {
                if (tool === 'pan') {
                  setIsDragging(true);
                  dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
                }
              }}
              onMouseMove={(e) => {
                if (tool === 'pan' && isDragging) {
                  setPan({
                    x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
                    y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
                  });
                }
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
              onClick={(e) => {
                if (tool === 'ruler') {
                  const p = getPct(e.clientX, e.clientY);
                  if (p) setRulerPoints((prev) => (prev.length >= 2 ? [p] : [...prev, p]));
                }
              }}
              className={`relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] p-3 flex items-center justify-center min-h-[450px] select-none ${
                tool === 'pan' ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-crosshair'
              }`}
            >
              <div
                ref={stageRef}
                className={`relative w-full max-w-[500px] ${
                  isAbnormal ? activePathology.aspectClass : study.aspectClass
                } transition-transform duration-100`}
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
              >
                {isAbnormal ? (
                  <img
                    src={activePathology.imageUrl}
                    alt={activePathology.alt}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-contain rounded-lg"
                    style={{ filter: filterCss }}
                  />
                ) : (
                  <RealCineViewport
                    frames={cineFrames}
                    position={position}
                    modality="MRI"
                    isFrozen={isFrozen}
                    playing={playing}
                    fallbackUrl={study.imageUrl}
                    fallbackAlt={study.title}
                    filterStyle={filterCss}
                  />
                )}

                {rulerPoints.length > 0 && (
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                    {rulerPoints.map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="1.2" fill="#22d3ee" />
                    ))}
                    {rulerPoints.length === 2 && (
                      <line x1={rulerPoints[0].x} y1={rulerPoints[0].y} x2={rulerPoints[1].x} y2={rulerPoints[1].y} stroke="#22d3ee" strokeWidth="0.6" strokeDasharray="1.8 1.2" />
                    )}
                  </svg>
                )}

                {showLabels && overlayOpacity > 0 && (
                  <div className="absolute inset-0 pointer-events-none" style={{ opacity: overlayOpacity / 100 }}>
                    {isAbnormal
                      ? activePathology.findings.map((f, idx) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={(e) => {
                              if (tool === 'inspect') {
                                e.stopPropagation();
                                setSelectedFindingId(f.id);
                              }
                            }}
                            style={{ left: `${f.x}%`, top: `${f.y}%` }}
                            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                              selectedFinding?.id === f.id
                                ? 'w-7 h-7 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                                : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        ))
                      : activeStructures.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={(e) => {
                              if (tool === 'inspect') {
                                e.stopPropagation();
                                setSelectedId(s.id);
                              }
                            }}
                            style={{ left: `${s.x}%`, top: `${s.y}%` }}
                            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                              selectedId === s.id
                                ? 'w-7 h-7 bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/30 scale-110 z-20'
                                : 'w-5 h-5 bg-black/75 text-cyan-200 border border-cyan-400/80 hover:scale-125'
                            }`}
                          >
                            {study.structures.findIndex((st) => st.id === s.id) + 1}
                          </button>
                        ))}
                  </div>
                )}

                {!isAbnormal &&
                  showPathology &&
                  study.pathologies.map((p) => (
                    <div key={p.id} style={{ left: `${p.x}%`, top: `${p.y}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20">
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-amber-400" />
                    </div>
                  ))}
              </div>

              <div
                className={`pointer-events-none absolute top-3 left-3 text-[11px] font-mono bg-black/60 px-2 py-1 rounded tabular-nums ${
                  isAbnormal ? 'text-rose-200' : 'text-cyan-200'
                }`}
              >
                {isAbnormal ? `ABNORMAL · ${activePathology.shortLabel} · ` : ''}
                {seqMeta.label} · TR {tr}ms · TE {te}ms
              </div>
              <div
                className={`pointer-events-none absolute top-3 right-3 text-[11px] font-mono bg-black/65 px-2 py-1 rounded tabular-nums ${
                  isFrozen ? 'text-amber-300' : 'text-slate-200'
                }`}
              >
                {activeFrame
                  ? `${isFrozen ? 'FROZEN · ' : 'LIVE · '}S${nearestIdx + 1}/${cineFrames.length} · ${activeFrame.label}`
                  : isAbnormal
                  ? 'Pathology Reference MRI'
                  : 'Key Reference Slice'}
              </div>
              {measuredMm && (
                <div className="absolute bottom-3 left-3 bg-black/80 border border-cyan-500/40 px-2.5 py-1 rounded text-xs font-mono text-cyan-200 tabular-nums">
                  {measuredMm} mm
                </div>
              )}
              {hasRealCine && !isAnnotatedFrame && (
                <div className="pointer-events-none absolute bottom-3 left-3 text-[10px] font-mono text-slate-200 bg-black/70 px-2 py-1 rounded">
                  Freeze on S{primaryFrameIdx + 1} for landmark pins
                </div>
              )}
            </div>
          )}

          {hasRealCine ? (
            <CineLoopBar
              frames={cineFrames}
              position={position}
              playing={playing}
              isFrozen={isFrozen}
              speed={cineSpeed}
              loopMode={loopMode}
              modality="MRI"
              filterStyle={filterCss}
              onTogglePlay={() => {
                if (isFrozen) {
                  setIsFrozen(false);
                  setPlaying(true);
                } else {
                  setPlaying((p) => !p);
                }
              }}
              onToggleFreeze={() => setIsFrozen((f) => !f)}
              onSeek={(pos) => {
                setIsFrozen(true);
                setPosition(pos);
              }}
              onChangeSpeed={setCineSpeed}
              onToggleLoopMode={() => setLoopMode((m) => (m === 'bounce' ? 'repeat' : 'bounce'))}
            />
          ) : isAbnormal ? (
            <div className="px-4 py-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-800 dark:text-rose-200">
              {activePathology.teachingPearl}
            </div>
          ) : (
            <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] text-xs text-slate-500 dark:text-slate-400">
              Single high-resolution reference slice · Switch to Brain Axial for the live 4-level T2 cine loop.
            </div>
          )}
        </section>

        {/* Right: Structures or Pathology Findings & Notes */}
        <aside className="lg:col-span-3 space-y-4">
          {isAbnormal ? (
            <>
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-rose-200 dark:border-rose-900/50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Pathology Findings
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {activePathology.findings.length}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {activePathology.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePathology.summary}
                </p>
                <div className="space-y-1 pt-1">
                  {activePathology.findings.map((f, idx) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFindingId(f.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        selectedFinding?.id === f.id
                          ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      <span className="font-mono text-[10px] mr-2 text-rose-400">{idx + 1}.</span>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {selectedFinding && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-50">{selectedFinding.label}</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedFinding.note}</p>
                  <div className="text-slate-700 dark:text-slate-300 font-medium pt-1">Key Differentials</div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activePathology.keyDifferentials.join(' · ')}
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  MRI Structures ({study.structures.length})
                </div>
                <div className="max-h-[250px] overflow-y-auto space-y-1 pr-1">
                  {study.structures.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedId(s.id);
                        if (hasRealCine && !isAnnotatedFrame) {
                          setIsFrozen(true);
                          setPosition(primaryFrameIdx);
                        }
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        selectedId === s.id
                          ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      {idx + 1}. {s.name}
                    </button>
                  ))}
                </div>
              </div>

              {selected && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                  <div className="font-mono text-cyan-700 dark:text-cyan-400">{selected.category}</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-50">{selected.name}</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selected.description}</p>
                  <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">Watchpoint</div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{selected.pathologyNote}</p>
                </div>
              )}
            </>
          )}

          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">MRI Notes</span>
              {savedFlag && (
                <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Saved
                </span>
              )}
            </div>
            <textarea
              rows={2}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write T1/T2 signal pearls..."
              className="w-full p-2 text-xs rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            <button
              onClick={() => {
                onSaveNote(study.id, noteDraft);
                setSavedFlag(true);
                window.setTimeout(() => setSavedFlag(false), 1800);
              }}
              className="w-full py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-[#1D2636] text-white hover:bg-slate-800 dark:hover:bg-[#263247] cursor-pointer"
            >
              Save Note
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
