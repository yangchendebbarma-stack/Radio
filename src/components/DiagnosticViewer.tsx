import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Columns2,
  Crosshair,
  Eye,
  EyeOff,
  Maximize2,
  Move,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  Check,
} from 'lucide-react';
import type { AnatomicalStructure, Study } from '../types';
import { WINDOW_PRESETS } from '../data/studies';
import { StudyPreviewVisual } from './StudyPreviewVisual';
import { NormalAbnormalToggle } from './NormalAbnormalToggle';
import { getPathologiesByStudyId } from '../data/pathologies';

type ToolMode = 'inspect' | 'pan' | 'ruler';

interface DiagnosticViewerProps {
  studies: Study[];
  activeStudyId: string;
  onSelectStudy: (studyId: string) => void;
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (studyId: string, note: string) => void;
}

interface Point {
  x: number; // percent 0-100
  y: number;
}

export const DiagnosticViewer: React.FC<DiagnosticViewerProps> = ({
  studies,
  activeStudyId,
  onSelectStudy,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
}) => {
  const study = useMemo(
    () => studies.find((s) => s.id === activeStudyId) ?? studies[0],
    [studies, activeStudyId]
  );

  const [slice, setSlice] = useState(study.defaultSlice);
  const [playing, setPlaying] = useState(false);
  const [brightness, setBrightness] = useState(study.defaultWindow.brightness);
  const [contrast, setContrast] = useState(study.defaultWindow.contrast);
  const [preset, setPreset] = useState(study.defaultWindow.preset);
  const [inverted, setInverted] = useState(false);
  const [overlayOpacity, setOverlayOpacity] = useState(85);
  const [showLabels, setShowLabels] = useState(true);
  const [showPathology, setShowPathology] = useState(false);
  const [tool, setTool] = useState<ToolMode>('inspect');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const [selectedStructureId, setSelectedStructureId] = useState<string | null>(
    study.structures[0]?.id ?? null
  );
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number; hu: number } | null>(null);
  const [rulerPoints, setRulerPoints] = useState<Point[]>([]);
  const [noteDraft, setNoteDraft] = useState(notes[study.id] ?? '');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const studyPathologies = useMemo(() => getPathologiesByStudyId(study.id), [study.id]);
  const [scanCondition, setScanCondition] = useState<'normal' | 'abnormal'>('normal');
  const [activePathId, setActivePathId] = useState<string>('');
  const [compareNormal, setCompareNormal] = useState(false);
  const [selectedFindingId, setSelectedFindingId] = useState<string>('');

  const activePathology = useMemo(
    () => studyPathologies.find((p) => p.id === activePathId) ?? studyPathologies[0] ?? null,
    [studyPathologies, activePathId]
  );
  const isAbnormal = scanCondition === 'abnormal' && !!activePathology;
  const selectedFinding = isAbnormal
    ? activePathology.findings.find((f) => f.id === selectedFindingId) ??
      activePathology.findings[0]
    : null;

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Sync viewer defaults when switching study
  useEffect(() => {
    setSlice(study.defaultSlice);
    setPlaying(false);
    setBrightness(study.defaultWindow.brightness);
    setContrast(study.defaultWindow.contrast);
    setPreset(study.defaultWindow.preset);
    setInverted(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRulerPoints([]);
    setSelectedStructureId(study.structures[0]?.id ?? null);
    setNoteDraft(notes[study.id] ?? '');
    setNoteSavedFeedback(false);
    setScanCondition('normal');
    setCompareNormal(false);
    const list = getPathologiesByStudyId(study.id);
    setActivePathId(list[0]?.id ?? '');
    setSelectedFindingId(list[0]?.findings[0]?.id ?? '');
  }, [study.id]);

  // Cine loop playback across slices
  useEffect(() => {
    if (!playing || study.sliceCount <= 1) return;
    const timer = window.setInterval(() => {
      setSlice((prev) => (prev >= study.sliceCount ? 1 : prev + 1));
    }, 320);
    return () => window.clearInterval(timer);
  }, [playing, study.sliceCount]);

  const activeStructures = useMemo(
    () =>
      study.structures.filter((s) => slice >= s.sliceMin && slice <= s.sliceMax),
    [study, slice]
  );

  const selectedStructure: AnatomicalStructure | null = useMemo(
    () => study.structures.find((s) => s.id === selectedStructureId) ?? null,
    [study, selectedStructureId]
  );

  const applyPreset = (key: string) => {
    const p = WINDOW_PRESETS[key];
    if (!p) return;
    setPreset(key);
    setBrightness(p.brightness);
    setContrast(p.contrast);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setBrightness(study.defaultWindow.brightness);
    setContrast(study.defaultWindow.contrast);
    setPreset(study.defaultWindow.preset);
    setInverted(false);
    setSlice(study.defaultSlice);
    setRulerPoints([]);
  };

  // Estimate Hounsfield Unit based on nearest labeled structure or distance from center
  const estimateHU = (xPct: number, yPct: number): number => {
    let nearest: AnatomicalStructure | null = null;
    let bestDist = Infinity;
    for (const s of study.structures) {
      const d = Math.hypot(s.x - xPct, s.y - yPct);
      if (d < bestDist) {
        bestDist = d;
        nearest = s;
      }
    }
    if (nearest && bestDist < 12) return nearest.estimatedHU;
    const centerDist = Math.hypot(xPct - 50, yPct - 50);
    if (centerDist > 44) return -995; // background air
    return Math.round(35 - (centerDist - 20) * 1.2);
  };

  const getRelativePct = (clientX: number, clientY: number): Point | null => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handleStageMouseMove = (e: React.MouseEvent) => {
    if (tool === 'pan' && isDragging) {
      setPan({
        x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
        y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
      });
      return;
    }
    const pt = getRelativePct(e.clientX, e.clientY);
    if (pt) {
      setHoverCoords({
        x: Math.round(pt.x * 10) / 10,
        y: Math.round(pt.y * 10) / 10,
        hu: estimateHU(pt.x, pt.y),
      });
    }
  };

  const handleStageMouseDown = (e: React.MouseEvent) => {
    if (tool === 'pan') {
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    }
  };

  const handleStageMouseUp = () => {
    setIsDragging(false);
  };

  const handleStageClick = (e: React.MouseEvent) => {
    if (tool === 'ruler') {
      const pt = getRelativePct(e.clientX, e.clientY);
      if (!pt) return;
      setRulerPoints((prev) => (prev.length >= 2 ? [pt] : [...prev, pt]));
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (study.sliceCount > 1 && tool !== 'pan') {
      e.preventDefault();
      setPlaying(false);
      setSlice((prev) => {
        const next = prev + (e.deltaY > 0 ? 1 : -1);
        return Math.max(1, Math.min(study.sliceCount, next));
      });
    } else if (tool === 'pan') {
      e.preventDefault();
      setZoom((prev) => Math.max(0.8, Math.min(3.5, prev - e.deltaY * 0.0015)));
    }
  };

  const measuredMm = useMemo(() => {
    if (rulerPoints.length < 2) return null;
    const dx = rulerPoints[1].x - rulerPoints[0].x;
    const dy = rulerPoints[1].y - rulerPoints[0].y;
    const distUnits = Math.hypot(dx, dy) * 5.12; // normalized to 512px matrix
    return (distUnits * study.pixelSpacingMm).toFixed(1);
  }, [rulerPoints, study.pixelSpacingMm]);

  const filterCss = `brightness(${brightness}%) contrast(${contrast}%) ${inverted ? 'invert(1)' : ''}`;
  const isSaved = bookmarks.includes(study.id);
  const currentLevelName = study.sliceLevelNames[slice - 1] ?? `Slice ${slice}`;

  const handleSaveNote = () => {
    onSaveNote(study.id, noteDraft);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1800);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Study Switcher & Title Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>{study.modality}</span>
            <span aria-hidden="true">·</span>
            <span>{study.region}</span>
            <span aria-hidden="true">·</span>
            <span>{study.sequenceInfo}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1 truncate">
            {study.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {studyPathologies.length > 0 && (
            <NormalAbnormalToggle
              value={scanCondition}
              onChange={(next) => {
                setScanCondition(next);
                setCompareNormal(false);
                if (next === 'abnormal' && activePathology) {
                  setSelectedFindingId(activePathology.findings[0]?.id ?? '');
                }
              }}
              abnormalCount={studyPathologies.length}
              normalLabel="Normal"
              abnormalLabel="Abnormal"
            />
          )}

          <select
            aria-label="Choose imaging study"
            value={study.id}
            onChange={(e) => onSelectStudy(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer max-w-[240px]"
          >
            {studies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.modality} — {s.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => onToggleBookmark(study.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSaved
                ? 'border-cyan-600 dark:border-cyan-400 text-cyan-700 dark:text-cyan-300 bg-cyan-500/10'
                : 'border-slate-200 dark:border-[#1E2735] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141B26]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Pathology Selector Chips (e.g., Pneumothorax / Pleural Effusion on Chest X-Ray) */}
      {isAbnormal && (
        <div className="flex flex-wrap items-center gap-2">
          {studyPathologies.map((p) => {
            const active = p.id === activePathology?.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setActivePathId(p.id);
                  setSelectedFindingId(p.findings[0]?.id ?? '');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                    : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-rose-500/50 hover:bg-rose-50/40 dark:hover:bg-rose-950/20'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{p.shortLabel}</span>
              </button>
            );
          })}
          <button
            onClick={() => setCompareNormal((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              compareNormal
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#161E2A]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Compare Normal</span>
          </button>
        </div>
      )}

      {/* Main Split PACS Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Control Column: Window/Level, Layers & Structures */}
        <aside className="lg:col-span-3 space-y-4 order-2 lg:order-1">
          {/* Window / Level Controls */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                Window &amp; Level
              </span>
              <button
                onClick={() => setInverted((v) => !v)}
                className={`text-xs font-medium px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  inverted
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Invert
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Object.keys(WINDOW_PRESETS).map((key) => (
                <button
                  key={key}
                  onClick={() => applyPreset(key)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                    preset === key
                      ? 'bg-cyan-600 border-cyan-600 text-white'
                      : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                >
                  {WINDOW_PRESETS[key].label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Brightness (Level)</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                    {brightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={180}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="clinical-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Contrast (Width)</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                    {contrast}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={220}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="clinical-slider w-full"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Annotation Opacity</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">
                    {overlayOpacity}%
                  </span>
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
            </div>
          </div>

          {/* Anatomical Layers List */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Anatomy ({activeStructures.length}/{study.structures.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLabels((v) => !v)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
                  title="Toggle labels on scan"
                >
                  {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{showLabels ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-1 pr-1">
              {study.structures.map((s, idx) => {
                const isVisibleOnSlice = slice >= s.sliceMin && slice <= s.sliceMax;
                const active = selectedStructureId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedStructureId(s.id);
                      if (!isVisibleOnSlice) {
                        setPlaying(false);
                        setSlice(Math.round((s.sliceMin + s.sliceMax) / 2));
                      }
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                    } ${!isVisibleOnSlice ? 'opacity-55' : ''}`}
                  >
                    <span className="truncate">
                      <span className="font-mono text-[10px] text-slate-400 mr-2 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {s.name}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">{s.category}</span>
                  </button>
                );
              })}
            </div>

            {study.pathologies.length > 0 && (
              <button
                onClick={() => setShowPathology((v) => !v)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  showPathology
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{showPathology ? 'Hide Pathology Check Zones' : 'Show Pathology Check Zones'}</span>
              </button>
            )}
          </div>
        </aside>

        {/* Center Diagnostic Viewport */}
        <section className="lg:col-span-6 space-y-3 order-1 lg:order-2">
          {/* Viewer Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
            <div className="flex items-center gap-1">
              {[
                { id: 'inspect' as ToolMode, label: 'Inspect', Icon: Crosshair },
                { id: 'pan' as ToolMode, label: 'Pan / Zoom', Icon: Move },
                { id: 'ruler' as ToolMode, label: 'Ruler', Icon: Ruler },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTool(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              <button
                onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
                aria-label="Zoom out"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 w-12 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(3.5, z + 0.2))}
                aria-label="Zoom in"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={resetView}
                title="Reset view & window"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scan Stage */}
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
              onWheel={handleWheel}
              onMouseDown={handleStageMouseDown}
              onMouseMove={handleStageMouseMove}
              onMouseUp={handleStageMouseUp}
              onMouseLeave={() => {
                setIsDragging(false);
                setHoverCoords(null);
              }}
              onClick={handleStageClick}
              className={`relative w-full bg-black rounded-xl overflow-hidden border border-slate-300 dark:border-[#1E2735] flex items-center justify-center min-h-[420px] sm:min-h-[540px] select-none ${
                tool === 'pan'
                  ? isDragging
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
                  : 'cursor-crosshair'
              }`}
            >
              {/* Inner transformed image + overlay container matching study aspect */}
              <div
                ref={stageRef}
                className={`relative w-full max-w-[540px] ${
                  isAbnormal ? activePathology.aspectClass : study.aspectClass
                } transition-transform duration-100 ease-out`}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                <StudyPreviewVisual
                  study={study}
                  filterStyle={filterCss}
                  overrideImageUrl={
                    isAbnormal
                      ? activePathology.imageUrl
                      : study.cineFrames && study.cineFrames.length > 0
                      ? study.cineFrames[
                          Math.min(
                            study.cineFrames.length - 1,
                            Math.floor(((slice - 1) / Math.max(1, study.sliceCount)) * study.cineFrames.length)
                          )
                        ].url
                      : undefined
                  }
                />

                {/* Ruler Measurement SVG */}
                {rulerPoints.length > 0 && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    {rulerPoints.map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="1.2" fill="#22d3ee" />
                    ))}
                    {rulerPoints.length === 2 && (
                      <line
                        x1={rulerPoints[0].x}
                        y1={rulerPoints[0].y}
                        x2={rulerPoints[1].x}
                        y2={rulerPoints[1].y}
                        stroke="#22d3ee"
                        strokeWidth="0.6"
                        strokeDasharray="1.8 1.2"
                      />
                    )}
                  </svg>
                )}

                {/* Anatomy or Pathology Finding Markers Overlay */}
                {showLabels && overlayOpacity > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ opacity: overlayOpacity / 100 }}
                  >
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
                            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold transition-transform duration-150 cursor-pointer ${
                              selectedFinding?.id === f.id
                                ? 'w-7 h-7 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                                : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                            }`}
                            title={f.label}
                          >
                            {idx + 1}
                          </button>
                        ))
                      : activeStructures.map((s) => {
                          const isActive = selectedStructureId === s.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={(e) => {
                                if (tool === 'inspect') {
                                  e.stopPropagation();
                                  setSelectedStructureId(s.id);
                                }
                              }}
                              style={{ left: `${s.x}%`, top: `${s.y}%` }}
                              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold transition-transform duration-150 cursor-pointer ${
                                isActive
                                  ? 'w-7 h-7 bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/35 scale-110 z-20'
                                  : 'w-5 h-5 bg-black/75 text-cyan-200 border border-cyan-400/80 hover:scale-125 z-10'
                              }`}
                              title={s.name}
                            >
                              {study.structures.findIndex((st) => st.id === s.id) + 1}
                            </button>
                          );
                        })}
                  </div>
                )}

                {/* Pathology Check Zones (Normal Mode only) */}
                {!isAbnormal &&
                  showPathology &&
                  study.pathologies.map((p) => (
                    <div
                      key={p.id}
                      style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
                    >
                      <div
                        className={`w-12 h-12 rounded-full border-2 border-dashed ${
                          p.severity === 'critical' ? 'border-rose-400' : 'border-amber-400'
                        }`}
                      />
                      <span
                        className={`mt-1 block text-[10px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap -translate-x-1/2 left-1/2 relative ${
                          p.severity === 'critical'
                            ? 'bg-rose-950/90 text-rose-200 border border-rose-500/40'
                            : 'bg-amber-950/90 text-amber-200 border border-amber-500/40'
                        }`}
                      >
                        {p.label}
                      </span>
                    </div>
                  ))}
              </div>

              {/* Subtle Corner DICOM Readouts */}
              <div
                className={`pointer-events-none absolute top-3 left-3 text-[11px] font-mono tabular-nums space-y-0.5 bg-black/55 px-2 py-1 rounded ${
                  isAbnormal ? 'text-rose-200' : 'text-slate-200/90'
                }`}
              >
                <div>
                  {isAbnormal ? `ABNORMAL · ${activePathology.shortLabel}` : `${study.modality} · ${study.plane}`}
                </div>
                <div>
                  {isAbnormal
                    ? activePathology.subtitle
                    : `Slice ${slice}/${study.sliceCount} · ${currentLevelName}`}
                </div>
              </div>

              <div className="pointer-events-none absolute top-3 right-3 text-[11px] font-mono text-slate-200/90 tabular-nums text-right bg-black/50 px-2 py-1 rounded">
                <div>B {brightness}% · C {contrast}%</div>
                <div>
                  {hoverCoords
                    ? `X ${hoverCoords.x.toFixed(0)} · Y ${hoverCoords.y.toFixed(0)} · ~${hoverCoords.hu} HU`
                    : 'Hover scan to sample'}
                </div>
              </div>

              {measuredMm !== null && (
                <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/80 border border-cyan-500/40 px-2.5 py-1 rounded text-xs font-mono text-cyan-200 tabular-nums">
                  <Ruler className="w-3.5 h-3.5" />
                  <span>{measuredMm} mm</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRulerPoints([]);
                    }}
                    className="text-slate-400 hover:text-white ml-1 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {tool === 'ruler' && rulerPoints.length < 2 && (
                <div className="pointer-events-none absolute bottom-3 right-3 bg-black/75 px-2.5 py-1 rounded text-xs text-cyan-200">
                  Click {rulerPoints.length === 0 ? 'start point' : 'end point'} to measure
                </div>
              )}
            </div>
          )}

          {/* Slice Scrubber Bar (Normal Mode multi-slice only) */}
          {!isAbnormal && study.sliceCount > 1 && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
              <button
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-100 dark:bg-[#17202D] text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#1E293A] cursor-pointer whitespace-nowrap shrink-0"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Cine Loop'}</span>
              </button>
              <input
                type="range"
                min={1}
                max={study.sliceCount}
                value={slice}
                aria-label="Slice index"
                onChange={(e) => {
                  setPlaying(false);
                  setSlice(Number(e.target.value));
                }}
                className="clinical-slider flex-1"
              />
              <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 w-14 text-right">
                {slice} / {study.sliceCount}
              </span>
            </div>
          )}
        </section>

        {/* Right Detail & Study Notes Column */}
        <aside className="lg:col-span-3 space-y-4 order-3">
          {isAbnormal ? (
            <>
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-rose-200 dark:border-rose-900/50 space-y-3">
                <div className="text-xs font-mono text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Abnormal Finding</span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  {activePathology.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {activePathology.summary}
                </p>
                <div className="space-y-1">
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
                {selectedFinding && (
                  <div className="pt-2.5 border-t border-slate-100 dark:border-[#1C2430] space-y-2 text-xs">
                    <div className="font-semibold text-slate-900 dark:text-slate-50">
                      {selectedFinding.label}
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {selectedFinding.note}
                    </p>
                    <div className="font-medium text-amber-700 dark:text-amber-300 pt-1">
                      Diagnostic Pearl
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {activePathology.teachingPearl}
                    </p>
                    <div className="font-medium text-slate-800 dark:text-slate-200 pt-1">
                      Key Differentials
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {activePathology.keyDifferentials.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : selectedStructure ? (
            <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
              <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
                {selectedStructure.category} · Est. {selectedStructure.estimatedHU} HU
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {selectedStructure.name}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {selectedStructure.description}
              </p>

              <div className="pt-2.5 border-t border-slate-100 dark:border-[#1C2430] space-y-2.5 text-xs">
                <div>
                  <div className="font-medium text-slate-800 dark:text-slate-200">
                    Normal Appearance
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {selectedStructure.normalAppearance}
                  </p>
                </div>
                <div>
                  <div className="font-medium text-amber-700 dark:text-amber-300">
                    Pathology Watchpoint
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {selectedStructure.pathologyNote}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] text-xs text-slate-500 dark:text-slate-400">
              Select any anatomical marker on the scan or list to inspect its clinical details.
            </div>
          )}

          {/* Key Teaching Points */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Key Teaching Points
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {study.teachingPoints.map((tp, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 shrink-0 tabular-nums">
                    {i + 1}.
                  </span>
                  <span>{tp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Persistent Study Notes */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="viewer-study-note"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Personal Study Notes
              </label>
              {noteSavedFeedback && (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Saved
                </span>
              )}
            </div>
            <textarea
              id="viewer-study-note"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              rows={3}
              placeholder="Write mnemonics, measurements, or differential pearls..."
              className="w-full p-2.5 text-xs rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
            />
            <button
              onClick={handleSaveNote}
              className="w-full py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-[#1D2636] hover:bg-slate-800 dark:hover:bg-[#263247] text-white transition-colors cursor-pointer"
            >
              Save Note Locally
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
