import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bookmark,
  Check,
  Columns2,
  Eye,
  EyeOff,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Study } from '../../types';
import { NormalAbnormalToggle } from '../NormalAbnormalToggle';
import {
  getPathologiesByModality,
  NORMAL_XRAY_BASELINES,
  type AbnormalScanEntry,
} from '../../data/pathologies';

interface XrayTopicViewProps {
  studies: Study[];
  bookmarks: string[];
  onToggleBookmark: (studyId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (studyId: string, note: string) => void;
  initialRegion?: 'all' | 'chest' | 'abdomen';
  initialCondition?: 'normal' | 'abnormal';
}

type XrayRegion = 'all' | 'chest' | 'abdomen';

interface NormalXrayEntry {
  id: string;
  region: 'chest' | 'abdomen';
  shortLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
  defaultBrightness: number;
  defaultContrast: number;
  structures: Array<{
    id: string;
    name: string;
    x: number;
    y: number;
    description: string;
    watchpoint: string;
  }>;
}

const NORMAL_XRAYS: NormalXrayEntry[] = [
  {
    id: 'cxr-pa-normal',
    region: 'chest',
    shortLabel: 'PA Chest X-Ray',
    title: 'Normal Upright PA Chest Radiograph',
    subtitle: 'Heart, mediastinum, lungs, pleural angles & clavicles',
    imageUrl: NORMAL_XRAY_BASELINES.cxrPa,
    alt: 'Normal upright PA chest X-ray showing clear dark lungs, sharp bilateral costophrenic angles, midline trachea, and normal cardiac silhouette',
    defaultBrightness: 100,
    defaultContrast: 108,
    structures: [
      {
        id: 'cxr-trachea',
        name: 'Midline Trachea',
        x: 50,
        y: 18,
        description: 'Dark midline air column descending straight over the spinous processes.',
        watchpoint: 'Deviation away from a hemithorax suggests tension pneumothorax or large effusion.',
      },
      {
        id: 'cxr-aorta',
        name: 'Aortic Knob',
        x: 56,
        y: 30,
        description: 'Smooth convex lateral border of the distal aortic arch on viewer right.',
        watchpoint: 'Loss of definition or widening raises suspicion for aneurysm or dissection.',
      },
      {
        id: 'cxr-hilum-r',
        name: 'Right Hilum',
        x: 41,
        y: 44,
        description: 'Central pulmonary arterial and venous trunk slightly lower than the left hilum.',
        watchpoint: 'Enlargement or nodular asymmetry warrants CT to rule out adenopathy or mass.',
      },
      {
        id: 'cxr-heart',
        name: 'Cardiac Silhouette',
        x: 57,
        y: 62,
        description: 'Normal cardiothoracic ratio (CTR) should measure < 0.50 on a PA upright film.',
        watchpoint: 'CTR > 0.50 defines cardiomegaly; correlate with vascular cephalization for CHF.',
      },
      {
        id: 'cxr-cp-r',
        name: 'Right Costophrenic Angle',
        x: 18,
        y: 74,
        description: 'Razor-sharp acute angle formed by the right hemidiaphragm and chest wall.',
        watchpoint: 'Blunting requires ~200–250 mL of pleural effusion on an upright film.',
      },
      {
        id: 'cxr-diaph',
        name: 'Right Hemidiaphragm Dome',
        x: 31,
        y: 70,
        description: 'Normally sits 1–2 cm higher than the left hemidiaphragm over the liver.',
        watchpoint: 'Always inspect directly underneath for a black crescent of free abdominal air.',
      },
    ],
  },
  {
    id: 'cxr-lat-normal',
    region: 'chest',
    shortLabel: 'Lateral Chest X-Ray',
    title: 'Normal Upright Lateral Chest Radiograph',
    subtitle: 'Retrosternal & retrocardiac spaces · spine sign',
    imageUrl: NORMAL_XRAY_BASELINES.cxrLateral,
    alt: 'Normal lateral chest X-ray showing clear retrosternal and retrocardiac spaces, aligned thoracic vertebrae, and sharp posterior costophrenic angles',
    defaultBrightness: 100,
    defaultContrast: 106,
    structures: [
      {
        id: 'lat-retro',
        name: 'Retrosternal Clear Space',
        x: 28,
        y: 40,
        description: 'Dark aerated anterior window directly behind the sternum above the heart.',
        watchpoint: 'Filling here suggests anterior mediastinal mass, thymoma, or lymphadenopathy.',
      },
      {
        id: 'lat-cardiac',
        name: 'Anterior Cardiac Border (RV)',
        x: 36,
        y: 64,
        description: 'Normal right ventricle contacts less than one-third of the lower retrosternal line.',
        watchpoint: 'Increased contact suggests right ventricular enlargement.',
      },
      {
        id: 'lat-spine',
        name: 'Thoracic Vertebrae (“Spine Sign”)',
        x: 68,
        y: 66,
        description: 'Vertebral bodies progressively appear darker (more lucent) as you scan inferiorly.',
        watchpoint: 'Sudden whitening of the lower spine signals hidden lower-lobe pneumonia or effusion.',
      },
      {
        id: 'lat-cp',
        name: 'Posterior Costophrenic Sulcus',
        x: 70,
        y: 82,
        description: 'Deepest dependent pleural recess — catches small effusions (~50–75 mL) first!',
        watchpoint: 'Even when PA angles look sharp, check here for subtle dependent fluid blunting.',
      },
    ],
  },
  {
    id: 'axr-kub-normal',
    region: 'abdomen',
    shortLabel: 'AP Abdomen (KUB)',
    title: 'Normal AP Abdominal Radiograph (KUB)',
    subtitle: 'Normal bowel gas distribution, psoas lines & bony landmarks',
    imageUrl: NORMAL_XRAY_BASELINES.axrKub,
    alt: 'Normal AP abdominal KUB radiograph with sparse non-dilated bowel gas, crisp bilateral psoas margins, and intact lumbar spine and pelvis',
    defaultBrightness: 100,
    defaultContrast: 106,
    structures: [
      {
        id: 'kub-gastric',
        name: 'Gastric Air Bubble',
        x: 64,
        y: 21,
        description: 'Normal small collection of swallowed gas in the left upper quadrant gastric fundus.',
        watchpoint: 'Massive isolated distension raises suspicion for gastric outlet obstruction.',
      },
      {
        id: 'kub-colon',
        name: 'Ascending & Transverse Colon',
        x: 30,
        y: 44,
        description: 'Normal non-dilated colon (<6 cm) containing mottled stool and sparse gas.',
        watchpoint: 'Central dilated loops >3 cm with cross-lumen folds indicate small bowel obstruction.',
      },
      {
        id: 'kub-psoas',
        name: 'Psoas Muscle Margins',
        x: 41,
        y: 49,
        description: 'Symmetric crisp oblique lines flanking the lumbar vertebral bodies.',
        watchpoint: 'Obliteration suggests retroperitoneal fluid, abscess, hemorrhage, or mass.',
      },
      {
        id: 'kub-spine',
        name: 'Lumbar Spine & Sacrum',
        x: 50,
        y: 42,
        description: 'Aligned lumbar vertebral bodies, pedicles, and transverse processes.',
        watchpoint: 'Trace the pedicles bilaterally to exclude lytic lesions or compression fractures.',
      },
      {
        id: 'kub-pelvis',
        name: 'Iliac Wings & SI Joints',
        x: 26,
        y: 66,
        description: 'Symmetric pelvic ring housing non-distended rectosigmoid gas centrally.',
        watchpoint: 'Check pelvic sidewalls for calcified phleboliths versus distal ureteral stones.',
      },
    ],
  },
];

const REGION_TABS: Array<{ id: XrayRegion; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'chest', label: 'Chest (CXR)' },
  { id: 'abdomen', label: 'Abdomen (AXR)' },
];

export const XrayTopicView: React.FC<XrayTopicViewProps> = ({
  studies,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  initialRegion = 'all',
  initialCondition = 'normal',
}) => {
  const cxrStudy = useMemo(
    () => studies.find((s) => s.id === 'chest-xray-pa') ?? studies[0],
    [studies]
  );
  const allAbnormalXrays = useMemo(() => getPathologiesByModality('X-Ray'), []);

  const [regionFilter, setRegionFilter] = useState<XrayRegion>(initialRegion);
  const [scanCondition, setScanCondition] = useState<'normal' | 'abnormal'>(initialCondition);
  const [activeNormalId, setActiveNormalId] = useState<string>(NORMAL_XRAYS[0].id);
  const [activePathId, setActivePathId] = useState<string>(allAbnormalXrays[0]?.id ?? '');
  const [compareNormal, setCompareNormal] = useState(false);

  const filteredNormals = useMemo(
    () =>
      regionFilter === 'all'
        ? NORMAL_XRAYS
        : NORMAL_XRAYS.filter((x) => x.region === regionFilter),
    [regionFilter]
  );
  const filteredAbnormals = useMemo(
    () =>
      regionFilter === 'all'
        ? allAbnormalXrays
        : allAbnormalXrays.filter((p) => p.xrayRegion === regionFilter),
    [allAbnormalXrays, regionFilter]
  );

  const activeNormal = useMemo(
    () => filteredNormals.find((x) => x.id === activeNormalId) ?? filteredNormals[0] ?? NORMAL_XRAYS[0],
    [filteredNormals, activeNormalId]
  );
  const activePathology = useMemo(
    () => filteredAbnormals.find((p) => p.id === activePathId) ?? filteredAbnormals[0] ?? allAbnormalXrays[0],
    [filteredAbnormals, allAbnormalXrays, activePathId]
  );
  const isAbnormal = scanCondition === 'abnormal' && !!activePathology;

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(108);
  const [inverted, setInverted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [rulerMode, setRulerMode] = useState(false);
  const [rulerPoints, setRulerPoints] = useState<Array<{ x: number; y: number }>>([]);
  const [selectedNormalStructId, setSelectedNormalStructId] = useState(activeNormal.structures[0].id);
  const [selectedFindingId, setSelectedFindingId] = useState(activePathology?.findings[0]?.id ?? '');
  const [noteDraft, setNoteDraft] = useState(notes[cxrStudy.id] ?? '');
  const [savedFlag, setSavedFlag] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const selectedStruct =
    activeNormal.structures.find((s) => s.id === selectedNormalStructId) ??
    activeNormal.structures[0];
  const selectedFinding = isAbnormal
    ? activePathology.findings.find((f) => f.id === selectedFindingId) ??
      activePathology.findings[0]
    : null;
  const isSaved = bookmarks.includes(cxrStudy.id);

  const handleSelectRegion = (next: XrayRegion) => {
    setRegionFilter(next);
    setCompareNormal(false);
    setRulerPoints([]);
    setZoom(1);
    const nextNormals = next === 'all' ? NORMAL_XRAYS : NORMAL_XRAYS.filter((x) => x.region === next);
    const nextPaths = next === 'all' ? allAbnormalXrays : allAbnormalXrays.filter((p) => p.xrayRegion === next);
    if (nextNormals[0]) {
      setActiveNormalId(nextNormals[0].id);
      setSelectedNormalStructId(nextNormals[0].structures[0].id);
    }
    if (nextPaths[0]) {
      setActivePathId(nextPaths[0].id);
      setSelectedFindingId(nextPaths[0].findings[0]?.id ?? '');
    }
  };

  const handleSelectNormal = (entry: NormalXrayEntry) => {
    setActiveNormalId(entry.id);
    setSelectedNormalStructId(entry.structures[0].id);
    setBrightness(entry.defaultBrightness);
    setContrast(entry.defaultContrast);
    setZoom(1);
    setRulerPoints([]);
  };

  const handleSelectPathology = (path: AbnormalScanEntry) => {
    setActivePathId(path.id);
    setSelectedFindingId(path.findings[0]?.id ?? '');
    setZoom(1);
    setRulerPoints([]);
  };

  const handleConditionChange = (next: 'normal' | 'abnormal') => {
    setScanCondition(next);
    setCompareNormal(false);
    setZoom(1);
    setRulerPoints([]);
    if (next === 'abnormal' && activePathology) {
      setSelectedFindingId(activePathology.findings[0]?.id ?? '');
    } else if (activeNormal) {
      setSelectedNormalStructId(activeNormal.structures[0].id);
    }
  };

  const resetControls = () => {
    setBrightness(100);
    setContrast(108);
    setInverted(false);
    setZoom(1);
    setRulerPoints([]);
    setRulerMode(false);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerMode || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setRulerPoints((prev) => (prev.length >= 2 ? [{ x, y }] : [...prev, { x, y }]));
  };

  const measuredMm = useMemo(() => {
    if (rulerPoints.length < 2) return null;
    const dx = rulerPoints[1].x - rulerPoints[0].x;
    const dy = rulerPoints[1].y - rulerPoints[0].y;
    return (Math.hypot(dx, dy) * 3.4).toFixed(1);
  }, [rulerPoints]);

  const imageFilter = `brightness(${brightness}%) contrast(${contrast}%) ${inverted ? 'invert(1)' : ''}`;

  const handleSaveNote = () => {
    onSaveNote(cxrStudy.id, noteDraft);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const chestAbnCount = allAbnormalXrays.filter((x) => x.xrayRegion === 'chest').length;
  const abdAbnCount = allAbnormalXrays.filter((x) => x.xrayRegion === 'abdomen').length;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">
            Radiography · {chestAbnCount} Chest (CXR) &amp; {abdAbnCount} Abdomen (AXR) Abnormalities · 3 Normal Baselines
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            X-Ray — Chest &amp; Abdomen Console
          </h1>
        </div>
        <NormalAbnormalToggle
          value={scanCondition}
          onChange={handleConditionChange}
          abnormalCount={filteredAbnormals.length}
          normalLabel="Normal X-Rays"
          abnormalLabel="Abnormal"
        />
      </div>

      {/* Region Filter + Study/Pathology Strip */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGION_TABS.map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleSelectRegion(tab.id)}
                className={`px-3 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                    : 'bg-slate-200/70 dark:bg-[#141C27] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {isAbnormal
            ? filteredAbnormals.map((p) => {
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
            : filteredNormals.map((entry) => {
                const active = entry.id === activeNormal.id;
                return (
                  <button
                    key={entry.id}
                    onClick={() => handleSelectNormal(entry)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm'
                        : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1C2430] text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-[#161E2A]'
                    }`}
                  >
                    {entry.shortLabel}
                  </button>
                );
              })}
        </div>
      </div>

      {/* Main 3-Column Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Controls */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                Film Controls
              </span>
              <button
                onClick={resetControls}
                className="text-xs text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Brightness / Exposure</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {brightness}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={160}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="clinical-slider w-full"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Window Contrast</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {contrast}%
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={200}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="clinical-slider w-full"
              />
            </label>

            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 dark:border-[#1C2430]">
              <button
                onClick={() => setInverted((v) => !v)}
                className={`py-2 px-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  inverted
                    ? 'bg-cyan-600 border-cyan-600 text-white'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                {inverted ? 'Black Bone' : 'Invert Gray'}
              </button>
              <button
                onClick={() => {
                  setRulerMode((v) => !v);
                  setRulerPoints([]);
                }}
                className={`py-2 px-2 text-xs font-medium rounded-lg border inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  rulerMode
                    ? 'bg-cyan-600 border-cyan-600 text-white'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" /> Caliper
              </button>
            </div>
            {rulerMode && (
              <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400">
                {measuredMm ? `Distance ≈ ${measuredMm} mm` : 'Click 2 points on the film'}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              Quick Check Rule
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {regionFilter === 'abdomen'
                ? '3–6–9 Rule: normal maximum luminal diameter is 3 cm small bowel, 6 cm colon, 9 cm cecum. Always inspect beneath the right hemidiaphragm for free gas.'
                : 'CXR ABCDE: Airways (trachea), Breathing (lungs/fissures/pleura), Cardiac (CTR < 0.50), Diaphragm (sharp angles & free air), Everything else (bones, soft tissue).'}
            </p>
          </div>
        </aside>

        {/* Center Viewport */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer whitespace-nowrap"
              >
                {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{showLabels ? 'Hide Markers' : 'Show Markers'}</span>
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
              {!isAbnormal && (
                <span className="hidden sm:inline text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                  {activeNormal.subtitle}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
                aria-label="Zoom out"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono tabular-nums w-12 text-center text-slate-600 dark:text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(2.6, z + 0.15))}
                aria-label="Zoom in"
                className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggleBookmark(cxrStudy.id)}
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
                  NORMAL · {activePathology.normalLabel}
                </div>
                <div className="relative w-full aspect-[3/4] overflow-hidden rounded-lg bg-black">
                  <img
                    src={activePathology.normalUrl}
                    alt={activePathology.normalLabel}
                    referrerPolicy="no-referrer"
                    style={{ filter: imageFilter }}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-rose-300 px-1">
                  ABNORMAL · {activePathology.shortLabel}
                </div>
                <div className="relative w-full aspect-[3/4] overflow-hidden rounded-lg bg-black">
                  <img
                    src={activePathology.imageUrl}
                    alt={activePathology.alt}
                    referrerPolicy="no-referrer"
                    style={{ filter: imageFilter }}
                    className="w-full h-full object-contain"
                  />
                  {showLabels &&
                    activePathology.findings.map((f, idx) => (
                      <button
                        key={f.id}
                        onClick={() => setSelectedFindingId(f.id)}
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
                    ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] p-3 flex items-center justify-center min-h-[500px]">
              <div
                ref={stageRef}
                onClick={handleStageClick}
                className={`relative w-full max-w-[440px] aspect-[3/4] transition-transform duration-150 overflow-hidden rounded-lg ${
                  rulerMode ? 'cursor-crosshair' : ''
                }`}
                style={{ transform: `scale(${zoom})` }}
              >
                <img
                  src={isAbnormal ? activePathology.imageUrl : activeNormal.imageUrl}
                  alt={isAbnormal ? activePathology.alt : activeNormal.alt}
                  referrerPolicy="no-referrer"
                  style={{ filter: imageFilter }}
                  className="w-full h-full object-contain select-none"
                  draggable={false}
                />

                {/* Caliper line overlay */}
                {rulerPoints.length > 0 && (
                  <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {rulerPoints.map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="1.3" className="fill-cyan-400 stroke-black" strokeWidth="0.4" />
                    ))}
                    {rulerPoints.length === 2 && (
                      <line
                        x1={rulerPoints[0].x}
                        y1={rulerPoints[0].y}
                        x2={rulerPoints[1].x}
                        y2={rulerPoints[1].y}
                        className="stroke-cyan-400"
                        strokeWidth="0.6"
                      />
                    )}
                  </svg>
                )}

                {showLabels &&
                  (isAbnormal
                    ? activePathology.findings.map((f, idx) => (
                        <button
                          key={f.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFindingId(f.id);
                          }}
                          style={{ left: `${f.x}%`, top: `${f.y}%` }}
                          aria-label={f.label}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                            selectedFinding?.id === f.id
                              ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/40 scale-110 z-20'
                              : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))
                    : activeNormal.structures.map((s, idx) => (
                        <button
                          key={s.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNormalStructId(s.id);
                          }}
                          style={{ left: `${s.x}%`, top: `${s.y}%` }}
                          aria-label={s.name}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-transform cursor-pointer ${
                            selectedStruct?.id === s.id
                              ? 'w-6 h-6 bg-cyan-400 text-slate-950 ring-4 ring-cyan-400/35 scale-110 z-20'
                              : 'w-5 h-5 bg-black/80 text-cyan-200 border border-cyan-400/80 hover:scale-125 z-10'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      )))}
              </div>

              <div
                className={`pointer-events-none absolute top-3 left-3 text-[11px] font-mono bg-black/65 px-2.5 py-1 rounded tabular-nums ${
                  isAbnormal ? 'text-rose-200' : 'text-cyan-200'
                }`}
              >
                {isAbnormal ? `ABNORMAL · ${activePathology.shortLabel}` : activeNormal.shortLabel}
              </div>
              <div className="pointer-events-none absolute bottom-3 left-3 text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-0.5 rounded tabular-nums">
                B {brightness}% · C {contrast}% {inverted ? '· INVERTED' : ''}
              </div>
            </div>
          )}
        </section>

        {/* Right Details Panel */}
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
                  <div className="font-semibold text-slate-900 dark:text-slate-50">
                    {selectedFinding.label}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedFinding.note}
                  </p>
                  <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                    Clinical Pearl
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
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                    Normal Landmarks
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {activeNormal.structures.length}
                  </span>
                </div>
                <div className="space-y-1">
                  {activeNormal.structures.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedNormalStructId(s.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        selectedStruct?.id === s.id
                          ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                      }`}
                    >
                      <span className="font-mono text-[10px] mr-2 text-slate-400">{idx + 1}.</span>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>

              {selectedStruct && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
                  <div className="font-semibold text-slate-900 dark:text-slate-50">
                    {selectedStruct.name}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedStruct.description}
                  </p>
                  <div className="text-amber-700 dark:text-amber-300 font-medium pt-1">
                    Watchpoint
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selectedStruct.watchpoint}
                  </p>
                </div>
              )}
            </>
          )}

          <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                X-Ray Study Notes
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
              placeholder="Save CXR or abdominal film patterns..."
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
    </div>
  );
};
