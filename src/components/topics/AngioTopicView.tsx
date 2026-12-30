import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Columns2,
  Eye,
  EyeOff,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Syringe,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Study } from '../../types';
import { AngiographySimulator } from '../SimulatorsView';
import { NormalAbnormalToggle } from '../NormalAbnormalToggle';
import { getPathologiesByModality, type AbnormalScanEntry } from '../../data/pathologies';
import coronaryAngioImg from '../../assets/images/scan_coronary_angio_real_1798595079395.jpg';
import spiderLcaImg from '../../assets/images/angio_spider_lca_real_2d_1798595711732.jpg';
import rcaLaoImg from '../../assets/images/angio_rca_lao_real_2d_1798595713760.jpg';

interface AngioTopicViewProps {
  studies: Study[];
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (studyId: string, note: string) => void;
}

interface AngioVessel {
  id: string;
  name: string;
  x: number;
  y: number;
  description: string;
  significance: string;
}

interface CadWatchZone {
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
}

interface AngioProjection {
  id: 'combined' | 'spider' | 'rca-lao';
  shortLabel: string;
  title: string;
  cArmAngle: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
  mmPerPercent: number;
  vessels: AngioVessel[];
  watchZones: CadWatchZone[];
}

const FRAME_RATES = [7.5, 15, 30];

const PROJECTIONS: AngioProjection[] = [
  {
    id: 'combined',
    shortLabel: 'Combined LCA & RCA',
    title: 'Dual Coronary Angiogram Overview',
    cArmAngle: 'AP / LAO 10° · Cranial 0°',
    subtitle: 'Overview of aortic root, LMCA, LAD, LCx & RCA arborization',
    imageUrl: coronaryAngioImg,
    alt: 'Real 2D coronary angiogram showing contrast-filled left and right coronary artery systems',
    mmPerPercent: 1.4,
    vessels: [
      {
        id: 'aortic-root',
        name: 'Aortic Root & Coronary Ostia',
        x: 48,
        y: 28,
        description: 'Origins of left and right coronary arteries arising from the sinuses of Valsalva.',
        significance: 'Check catheter engagement depth to avoid damping or ostial dissection.',
      },
      {
        id: 'lmca',
        name: 'Left Main Coronary Artery (LMCA)',
        x: 55,
        y: 24,
        description: 'Short high-flow trunk supplying ~75% of the left ventricular myocardium.',
        significance: 'Stenosis >= 50% defines high-risk left main disease requiring urgent revascularization.',
      },
      {
        id: 'lad',
        name: 'Left Anterior Descending (LAD)',
        x: 65,
        y: 48,
        description: 'Courses down the anterior interventricular groove supplying the septum and apex.',
        significance: 'Proximal occlusion causes extensive anterior wall ST-elevation MI.',
      },
      {
        id: 'lcx',
        name: 'Left Circumflex (LCx) / Diagonal',
        x: 74,
        y: 34,
        description: 'Supplies the lateral and posterolateral left ventricular walls.',
        significance: 'Acute occlusion can present with subtle lateral or posterior ECG changes.',
      },
      {
        id: 'rca',
        name: 'Right Coronary Artery (RCA)',
        x: 30,
        y: 50,
        description: 'Classic C-shaped arterial loop coursing inside the right atrioventricular groove.',
        significance: 'Supplies SA/AV nodes in most patients; proximal block produces inferior STEMI.',
      },
      {
        id: 'distal-rca',
        name: 'Distal RCA / Crux Region',
        x: 44,
        y: 83,
        description: 'Inferior termination giving rise to the PDA in right-dominant circulation (~85%).',
        significance: 'Determines coronary dominance and posterior septal blood supply.',
      },
    ],
    watchZones: [
      {
        id: 'wz-comb-lad',
        label: 'Proximal LAD',
        x: 60,
        y: 35,
        note: 'Common high-risk site for plaque rupture (“widowmaker” zone).',
      },
      {
        id: 'wz-comb-rca',
        label: 'Mid-RCA',
        x: 30,
        y: 58,
        note: 'Assess lumen smoothness for focal eccentricity or calcification.',
      },
    ],
  },
  {
    id: 'spider',
    shortLabel: 'Spider View (LCA)',
    title: 'Left Coronary System — Spider View',
    cArmAngle: 'LAO 45° · Caudal 30°',
    subtitle: 'Opens the LMCA bifurcation clearly into LAD, ramus & LCx branches',
    imageUrl: spiderLcaImg,
    alt: 'Real 2D Spider view LAO caudal coronary angiogram highlighting left main bifurcation, LAD, and circumflex branches',
    mmPerPercent: 1.25,
    vessels: [
      {
        id: 'spider-lmca',
        name: 'Left Main Coronary Artery (LMCA)',
        x: 40,
        y: 20,
        description: 'Projects cleanly without overlap before dividing into LAD and LCx trunks.',
        significance: 'Spider view is the gold-standard projection for ostial and distal LMCA disease.',
      },
      {
        id: 'spider-lad',
        name: 'LAD Trunk',
        x: 56,
        y: 48,
        description: 'Sweeps inferiorly and rightward across the anterior interventricular septum.',
        significance: 'Count septal perforators and diagonal branches along its anterior course.',
      },
      {
        id: 'spider-lcx',
        name: 'Left Circumflex / Diagonal Branches',
        x: 71,
        y: 33,
        description: 'Lateral arterial fan separated cleanly from the LAD by caudal angulation.',
        significance: 'Essential for evaluating ostial LCx stenosis and bifurcation angles.',
      },
      {
        id: 'spider-om',
        name: 'Obtuse Marginal / Distal LCx',
        x: 80,
        y: 55,
        description: 'Distal lateral branches perfusing the free wall of the left ventricle.',
        significance: 'Evaluate caliber and distal runoff before considering PCI or grafting.',
      },
      {
        id: 'spider-rca',
        name: 'Right Coronary Artery (Reflux)',
        x: 16,
        y: 51,
        description: 'Contralateral C-loop visible on the left side of the frame during aortic root fill.',
        significance: 'Useful reference confirming relative balance between left and right circulations.',
      },
      {
        id: 'spider-distal-rca',
        name: 'Distal Posterior Branch',
        x: 33,
        y: 83,
        description: 'Inferior termination extending beneath the cardiac crux.',
        significance: 'Inspect for retrograde collaterals if the LAD is chronically occluded.',
      },
    ],
    watchZones: [
      {
        id: 'wz-spider-bif',
        label: 'LMCA Bifurcation',
        x: 49,
        y: 25,
        note: 'Key angulated bifurcation where ostial LAD or LCx lesions frequently hide on AP views.',
      },
      {
        id: 'wz-spider-plad',
        label: 'Proximal LAD',
        x: 51,
        y: 35,
        note: 'Verify smooth concentric margins without tapering or intraluminal haziness.',
      },
    ],
  },
  {
    id: 'rca-lao',
    shortLabel: 'LAO 40° (RCA)',
    title: 'Right Coronary Artery — C-Loop Projection',
    cArmAngle: 'LAO 40° · Cranial 0°',
    subtitle: 'Unfolds the entire RCA from ostium around the AV groove to PDA & PLB',
    imageUrl: rcaLaoImg,
    alt: 'Real 2D LAO 40 degree coronary angiogram showing the right coronary artery C-loop, crux, PDA, and posterolateral branch',
    mmPerPercent: 1.35,
    vessels: [
      {
        id: 'rca-ostium',
        name: 'Guide Catheter & RCA Ostium',
        x: 42,
        y: 33,
        description: 'Selective engagement at the right sinus of Valsalva with contrast injection.',
        significance: 'Always inspect ostium for catheter-induced spasm or true atherosclerotic narrowing.',
      },
      {
        id: 'rca-prox',
        name: 'Proximal RCA',
        x: 34,
        y: 41,
        description: 'Horizontal-to-vertical initial bend giving off the conus and SA nodal branches.',
        significance: 'High-shear curvature prone to eccentric plaque and heavy calcification.',
      },
      {
        id: 'rca-mid',
        name: 'Mid-RCA (Vertical C-Loop)',
        x: 32,
        y: 57,
        description: 'Long vertical segment descending straight along the right AV groove.',
        significance: 'LAO 40° maximizes length visualization and minimizes foreshortening.',
      },
      {
        id: 'rca-crux',
        name: 'Distal RCA / Crux',
        x: 52,
        y: 71,
        description: 'Inferior junction where the AV groove meets the posterior interventricular septum.',
        significance: 'Gives off the AV nodal branch; ischemia here risks transient or complete heart block.',
      },
      {
        id: 'rca-pda',
        name: 'Posterior Descending Artery (PDA)',
        x: 71,
        y: 63,
        description: 'Runs along the inferior interventricular septum supplying septal perforators.',
        significance: 'Confirms right coronary dominance (~85% of adults).',
      },
      {
        id: 'rca-plb',
        name: 'Posterolateral Branch (PLB)',
        x: 74,
        y: 76,
        description: 'Continues along the posterior LV wall after the PDA origin.',
        significance: 'Supplies the inferolateral left ventricular territory.',
      },
    ],
    watchZones: [
      {
        id: 'wz-rca-bend',
        label: 'Prox-to-Mid Bend',
        x: 34,
        y: 42,
        note: 'Classic tortuous flexion point where stent delivery and calcification pose challenges.',
      },
      {
        id: 'wz-rca-crux',
        label: 'Distal Crux Bifurcation',
        x: 52,
        y: 71,
        note: 'Check distal bifurcation protecting both PDA and PLB runoff.',
      },
    ],
  },
];

interface Point {
  x: number;
  y: number;
}

export const AngioTopicView: React.FC<AngioTopicViewProps> = ({
  studies,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
}) => {
  const [mode, setMode] = useState<'real' | 'carm'>('real');
  const [scanCondition, setScanCondition] = useState<'normal' | 'abnormal'>('normal');
  const [projectionId, setProjectionId] = useState<AngioProjection['id']>('combined');
  const abnormalAngioList = useMemo(() => getPathologiesByModality('Angio'), []);
  const [activePathId, setActivePathId] = useState<string>(abnormalAngioList[0]?.id ?? '');
  const [compareNormal, setCompareNormal] = useState(false);

  const angioStudy = useMemo(
    () => studies.find((s) => s.modality === 'Angiography') ?? studies[0],
    [studies]
  );
  const projection = useMemo(
    () => PROJECTIONS.find((p) => p.id === projectionId) ?? PROJECTIONS[0],
    [projectionId]
  );
  const activePathology = useMemo(
    () => abnormalAngioList.find((p) => p.id === activePathId) ?? abnormalAngioList[0],
    [abnormalAngioList, activePathId]
  );
  const isAbnormal = scanCondition === 'abnormal' && !!activePathology;

  // Real fluoroscopy controls
  const [contrast, setContrast] = useState(112);
  const [brightness, setBrightness] = useState(100);
  const [dsaInvert, setDsaInvert] = useState(false);
  const [fps, setFps] = useState(15);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState(true);
  const [showWatchZones, setShowWatchZones] = useState(false);
  const [rulerMode, setRulerMode] = useState(false);
  const [rulerPts, setRulerPts] = useState<Point[]>([]);
  const [selectedId, setSelectedId] = useState<string>(projection.vessels[0].id);
  const [selectedFindingId, setSelectedFindingId] = useState<string>(
    activePathology?.findings[0]?.id ?? ''
  );
  const [noteDraft, setNoteDraft] = useState(notes[angioStudy.id] ?? '');
  const [savedFlag, setSavedFlag] = useState(false);

  const selectedFinding = isAbnormal
    ? activePathology.findings.find((f) => f.id === selectedFindingId) ??
      activePathology.findings[0]
    : null;

  // Contrast bolus injection animation state (0 = resting full opacification, >0 = wash-in wave)
  const [injecting, setInjecting] = useState(false);
  const [bolusProgress, setBolusProgress] = useState<number>(1);
  const rafRef = useRef<number | null>(null);

  // Panning state
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const selected =
    projection.vessels.find((v) => v.id === selectedId) ?? projection.vessels[0];
  const isSaved = bookmarks.includes(angioStudy.id);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSelectProjection = (proj: AngioProjection) => {
    setProjectionId(proj.id);
    setSelectedId(proj.vessels[0].id);
    setRulerPts([]);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setCompareNormal(false);
  };

  const handleSelectPathology = (path: AbnormalScanEntry) => {
    setActivePathId(path.id);
    setSelectedFindingId(path.findings[0]?.id ?? '');
    setRulerPts([]);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleConditionChange = (next: 'normal' | 'abnormal') => {
    setScanCondition(next);
    setCompareNormal(false);
    setRulerPts([]);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (next === 'abnormal' && activePathology) {
      setSelectedFindingId(activePathology.findings[0]?.id ?? '');
    }
  };

  const triggerContrastBolus = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setInjecting(true);
    setBolusProgress(0);
    const start = performance.now();
    // Higher fps = crisper perceived cine acquisition speed
    const durationMs = fps === 30 ? 2200 : fps === 15 ? 2600 : 3200;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      setBolusProgress(t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setInjecting(false);
        setBolusProgress(1);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const resetControls = () => {
    setContrast(112);
    setBrightness(100);
    setDsaInvert(false);
    setFps(15);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRulerPts([]);
    setRulerMode(false);
    setShowWatchZones(false);
  };

  const handleSaveNote = () => {
    onSaveNote(angioStudy.id, noteDraft);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setRulerPts((prev) => (prev.length >= 2 ? [{ x, y }] : [...prev, { x, y }]));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (rulerMode || zoom <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const effectiveMmPerPct = isAbnormal
    ? activePathology.mmPerPercent ?? 1.35
    : projection.mmPerPercent;

  const rulerLengthMm = useMemo(() => {
    if (rulerPts.length < 2) return null;
    const dx = (rulerPts[1].x - rulerPts[0].x) * 1.33; // 4:3 width adjustment
    const dy = rulerPts[1].y - rulerPts[0].y;
    return Math.hypot(dx, dy) * effectiveMmPerPct;
  }, [rulerPts, effectiveMmPerPct]);

  // Subtle wash-in contrast modulation during bolus injection
  const dynamicContrast = injecting
    ? Math.round(contrast * (0.45 + 0.72 * Math.sin(Math.min(1, bolusProgress * 1.15) * (Math.PI / 2))))
    : contrast;
  const dynamicBrightness = injecting
    ? Math.round(brightness * (1.14 - 0.14 * Math.sin(Math.min(1, bolusProgress * 1.15) * (Math.PI / 2))))
    : brightness;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
            Coronary Angiography &amp; Fluoroscopy · 3 Real 2D Projections
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            Real 2D Cath-Lab Angiograms &amp; 3D C-Arm
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'real' && (
            <NormalAbnormalToggle
              value={scanCondition}
              onChange={handleConditionChange}
              abnormalCount={abnormalAngioList.length}
              normalLabel="Normal Views"
              abnormalLabel="Abnormal"
            />
          )}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#121822]">
            <button
              onClick={() => setMode('real')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'real'
                  ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Real 2D Angiograms
            </button>
            <button
              onClick={() => setMode('carm')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'carm'
                  ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              3D C-Arm Simulator
            </button>
          </div>
        </div>
      </div>

      {mode === 'carm' ? (
        <AngiographySimulator />
      ) : (
        <>
          {/* Projection / Pathology Switcher Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {isAbnormal
              ? abnormalAngioList.map((p) => {
                  const active = p.id === activePathology.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPathology(p)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              : PROJECTIONS.map((proj) => {
                  const active = proj.id === projection.id;
                  return (
                    <button
                      key={proj.id}
                      onClick={() => handleSelectProjection(proj)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
                          : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      {proj.shortLabel}
                    </button>
                  );
                })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Cath-Lab Fluoroscopy Controls */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    Fluoroscopy Controls
                  </span>
                  <button
                    onClick={resetControls}
                    className="text-xs text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] space-y-0.5">
                  <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400 tabular-nums">
                    {isAbnormal ? activePathology.cArmAngle : projection.cArmAngle}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {isAbnormal ? activePathology.subtitle : projection.subtitle}
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Exposure (kVp)</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {brightness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={55}
                    max={160}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="clinical-slider w-full"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Vessel Contrast</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {contrast}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={220}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="clinical-slider w-full"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs text-slate-600 dark:text-slate-400">Acquisition Frame Rate</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {FRAME_RATES.map((rate) => (
                      <button
                        key={rate}
                        onClick={() => setFps(rate)}
                        className={`py-1.5 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                          fps === rate
                            ? 'bg-cyan-600 border-cyan-600 text-white'
                            : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                        }`}
                      >
                        {rate} fps
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-[#1C2430]">
                  <button
                    onClick={triggerContrastBolus}
                    disabled={injecting}
                    className="w-full py-2 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-70 text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Syringe className="w-3.5 h-3.5" />
                    {injecting ? 'Opacifying Vessels...' : 'Inject Contrast Bolus'}
                  </button>

                  <button
                    onClick={() => setDsaInvert((v) => !v)}
                    className={`w-full py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      dsaInvert
                        ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-950'
                        : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                    }`}
                  >
                    {dsaInvert ? 'DSA Subtraction Invert ON' : 'DSA Subtraction Invert'}
                  </button>

                  {!isAbnormal && (
                    <button
                      onClick={() => setShowWatchZones((v) => !v)}
                      className={`w-full py-2 text-xs font-medium rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        showWatchZones
                          ? 'bg-amber-500/15 border-amber-500/60 text-amber-800 dark:text-amber-200'
                          : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {showWatchZones ? 'Hide CAD Watch Zones' : 'Show CAD Watch Zones'}
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Center: Real 2D Fluoroscopic Angiogram */}
            <section className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setShowLabels((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer whitespace-nowrap"
                  >
                    {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{showLabels ? 'Hide Markers' : 'Show Markers'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setRulerMode((v) => !v);
                      setRulerPts([]);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      rulerMode
                        ? 'bg-cyan-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Caliper</span>
                  </button>
                  {isAbnormal && (
                    <button
                      onClick={() => setCompareNormal((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        compareNormal
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Compare Normal</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const next = Math.max(0.85, zoom - 0.2);
                      setZoom(next);
                      if (next <= 1) setPan({ x: 0, y: 0 });
                    }}
                    aria-label="Zoom out"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono tabular-nums w-12 text-center text-slate-600 dark:text-slate-300">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    onClick={() => setZoom((z) => Math.min(2.6, z + 0.2))}
                    aria-label="Zoom in"
                    className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onToggleBookmark(angioStudy.id)}
                    className={`ml-1 p-1.5 rounded-md cursor-pointer ${
                      isSaved
                        ? 'text-cyan-600 dark:text-cyan-400'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                    title={isSaved ? 'Saved' : 'Save study'}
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
                    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg bg-black">
                      <img
                        src={activePathology.normalUrl}
                        alt={activePathology.normalLabel}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                        style={{
                          filter: `brightness(${dynamicBrightness}%) contrast(${dynamicContrast}%) ${
                            dsaInvert ? 'invert(1)' : ''
                          }`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-rose-300 px-1">
                      ABNORMAL · {activePathology.shortLabel}
                    </div>
                    <div className="relative w-full aspect-[4/3] overflow-hidden rounded-lg bg-black">
                      <img
                        src={activePathology.imageUrl}
                        alt={activePathology.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                        style={{
                          filter: `brightness(${dynamicBrightness}%) contrast(${dynamicContrast}%) ${
                            dsaInvert ? 'invert(1)' : ''
                          }`,
                        }}
                      />
                      {showLabels &&
                        activePathology.findings.map((f, idx) => (
                          <button
                            key={f.id}
                            onClick={() => setSelectedFindingId(f.id)}
                            style={{ left: `${f.x}%`, top: `${f.y}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                              selectedFinding?.id === f.id
                                ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                                : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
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
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className={`relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] p-3 flex items-center justify-center min-h-[440px] select-none ${
                    rulerMode ? 'cursor-crosshair' : zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                >
                  <div
                    onClick={handleStageClick}
                    className="relative w-full max-w-[600px] aspect-[4/3] transition-transform duration-100 overflow-hidden rounded-lg"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    }}
                  >
                    <img
                      src={isAbnormal ? activePathology.imageUrl : projection.imageUrl}
                      alt={isAbnormal ? activePathology.alt : projection.alt}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="w-full h-full object-contain"
                      style={{
                        filter: `brightness(${dynamicBrightness}%) contrast(${dynamicContrast}%) ${
                          dsaInvert ? 'invert(1)' : ''
                        }`,
                      }}
                    />

                    {/* Subtle top-to-bottom contrast wash-in curtain during bolus pulse */}
                    {injecting && (
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background: `linear-gradient(to bottom, transparent ${
                            bolusProgress * 120 - 15
                          }%, rgba(255,255,255,0.28) ${bolusProgress * 120 + 20}%)`,
                        }}
                      />
                    )}

                    {/* CAD Watch Zone Rings */}
                    {!isAbnormal &&
                      showWatchZones &&
                      projection.watchZones.map((wz) => (
                        <div
                          key={wz.id}
                          style={{ left: `${wz.x}%`, top: `${wz.y}%` }}
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-10"
                        >
                          <div className="w-11 h-11 rounded-full border-2 border-dashed border-amber-400 bg-amber-400/15" />
                          <span className="text-[9px] font-mono bg-black/80 text-amber-300 px-1.5 py-0.5 rounded whitespace-nowrap">
                            {wz.label}
                          </span>
                        </div>
                      ))}

                    {/* Landmark / Finding Pins */}
                    {showLabels &&
                      (isAbnormal
                        ? activePathology.findings.map((f, idx) => (
                            <button
                              key={f.id}
                              onClick={(e) => {
                                if (rulerMode) return;
                                e.stopPropagation();
                                setSelectedFindingId(f.id);
                              }}
                              style={{ left: `${f.x}%`, top: `${f.y}%` }}
                              aria-label={f.label}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                                selectedFinding?.id === f.id
                                  ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/35 scale-110 z-20'
                                  : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          ))
                        : projection.vessels.map((v, idx) => (
                            <button
                              key={v.id}
                              onClick={(e) => {
                                if (rulerMode) return;
                                e.stopPropagation();
                                setSelectedId(v.id);
                              }}
                              style={{ left: `${v.x}%`, top: `${v.y}%` }}
                              aria-label={v.name}
                              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                                selected?.id === v.id
                                  ? 'w-6 h-6 bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/35 scale-110 z-20'
                                  : 'w-5 h-5 bg-black/80 text-cyan-200 border border-cyan-400/80 hover:scale-125 z-10'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          )))}

                    {/* Caliper Ruler Overlay */}
                    {rulerPts.length > 0 && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full z-30"
                      >
                        {rulerPts.length === 2 && (
                          <line
                            x1={rulerPts[0].x}
                            y1={rulerPts[0].y}
                            x2={rulerPts[1].x}
                            y2={rulerPts[1].y}
                            stroke="#22d3ee"
                            strokeWidth="0.6"
                            strokeDasharray="1.5 1"
                          />
                        )}
                        {rulerPts.map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="1.3"
                            fill="#22d3ee"
                            stroke="#020617"
                            strokeWidth="0.4"
                          />
                        ))}
                      </svg>
                    )}
                  </div>

                  {/* Live Cath-Lab Readout */}
                  <div
                    className={`pointer-events-none absolute top-3 left-3 text-[11px] font-mono bg-black/65 px-2.5 py-1 rounded tabular-nums ${
                      isAbnormal ? 'text-rose-200' : 'text-cyan-200'
                    }`}
                  >
                    {isAbnormal ? `ABNORMAL · ${activePathology.shortLabel}` : projection.shortLabel} ·{' '}
                    {fps} fps · {dsaInvert ? 'DSA Invert' : 'Cine Fluoroscopy'}
                  </div>

                  {rulerMode && (
                    <div className="pointer-events-none absolute bottom-3 left-3 text-[11px] font-mono text-cyan-200 bg-black/70 px-2.5 py-1 rounded tabular-nums">
                      {rulerLengthMm !== null
                        ? `Segment length ≈ ${rulerLengthMm.toFixed(1)} mm (click to reset)`
                        : rulerPts.length === 1
                        ? 'Click second point along vessel lumen'
                        : 'Caliper active · click 2 points to measure'}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Right: Coronary Vessels or Pathology Findings & Notes */}
            <aside className="lg:col-span-3 space-y-4">
              {isAbnormal ? (
                <>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-rose-200 dark:border-rose-900/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Angiographic Findings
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
                      <div className="font-semibold text-slate-900 dark:text-slate-50">
                        {selectedFinding.label}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {selectedFinding.note}
                      </p>
                      <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                        Cath-Lab Pearl
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {activePathology.teachingPearl}
                      </p>
                      <div className="text-slate-700 dark:text-slate-300 font-medium pt-1">
                        Key Differentials
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {activePathology.keyDifferentials.join(' · ')}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Coronary Vessels
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {projection.vessels.length}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {projection.vessels.map((v, idx) => (
                        <button
                          key={v.id}
                          onClick={() => setSelectedId(v.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            selected?.id === v.id
                              ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                          }`}
                        >
                          <span className="font-mono text-[10px] mr-2 text-slate-400">{idx + 1}.</span>
                          {v.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selected && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-50">
                        {selected.name}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {selected.description}
                      </p>
                      <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                        Clinical Significance
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {selected.significance}
                      </p>
                    </div>
                  )}

                  {showWatchZones && (
                    <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2 text-xs">
                      <div className="font-semibold text-amber-800 dark:text-amber-300">
                        High-Yield CAD Watch Zones
                      </div>
                      <div className="space-y-2">
                        {projection.watchZones.map((wz) => (
                          <div key={wz.id}>
                            <div className="font-medium text-slate-900 dark:text-slate-100">
                              {wz.label}
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 leading-snug">{wz.note}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Angio Study Notes
                  </span>
                  {savedFlag && (
                    <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Save C-arm projection or coronary dominance notes..."
                  className="w-full p-2 text-xs rounded-lg bg-slate-50 dark:bg-[#0B0F16] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                />
                <button
                  onClick={handleSaveNote}
                  className="w-full py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-[#1D2636] text-white hover:bg-slate-800 dark:hover:bg-[#263247] cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};
