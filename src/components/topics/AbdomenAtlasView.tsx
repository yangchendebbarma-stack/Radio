import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Columns2,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getAbdominalPathologies,
  type AbnormalScanEntry,
  type PathologyModality,
} from '../../data/pathologies';

type ModalityFilter = 'All' | PathologyModality;

const MODALITY_TABS: Array<{ id: ModalityFilter; label: string }> = [
  { id: 'All', label: 'All Modalities' },
  { id: 'US', label: 'Ultrasound' },
  { id: 'CT', label: 'CT' },
  { id: 'MRI', label: 'MRI / MRCP' },
  { id: 'X-Ray', label: 'X-Ray' },
];

export const AbdomenAtlasView: React.FC = () => {
  const allAbdomen = useMemo(() => getAbdominalPathologies(), []);
  const [modalityFilter, setModalityFilter] = useState<ModalityFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(allAbdomen[0]?.id ?? '');
  const [compareNormal, setCompareNormal] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [selectedPinId, setSelectedPinId] = useState<string>(
    allAbdomen[0]?.findings[0]?.id ?? ''
  );
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(108);
  const [zoom, setZoom] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allAbdomen.filter((item) => {
      if (modalityFilter !== 'All' && item.modality !== modalityFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.shortLabel} ${item.modality} ${item.summary} ${item.keyDifferentials.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [allAbdomen, modalityFilter, query]);

  const activeScan: AbnormalScanEntry = useMemo(
    () => filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? allAbdomen[0],
    [filtered, selectedId, allAbdomen]
  );

  const activePin =
    activeScan.findings.find((f) => f.id === selectedPinId) ?? activeScan.findings[0];

  const handleSelectScan = (item: AbnormalScanEntry) => {
    setSelectedId(item.id);
    setSelectedPinId(item.findings[0]?.id ?? '');
    setCompareNormal(false);
    setZoom(1);
  };

  const countForModality = (mod: ModalityFilter) =>
    mod === 'All'
      ? allAbdomen.length
      : allAbdomen.filter((i) => i.modality === mod).length;

  const imgFilter = `brightness(${brightness}%) contrast(${contrast}%)`;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <div className="text-xs font-mono text-rose-600 dark:text-rose-400">
            Abdomen Pathology Atlas · {allAbdomen.length} High-Yield Conditions Across US, CT, MRI/MRCP &amp; X-Ray
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mt-1">
            All Abdominal Abnormalities
          </h1>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search appendicitis, stone, air..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1E2735] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
        </div>
      </div>

      {/* Modality Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {MODALITY_TABS.map((tab) => {
          const active = modalityFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setModalityFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                active
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label} ({countForModality(tab.id)})
            </button>
          );
        })}
      </div>

      {/* Active Diagnostic Inspector */}
      {activeScan && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430]">
          {/* Image Stage */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowPins((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                >
                  {showPins ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {showPins ? 'Hide Pins' : 'Show Pins'}
                </button>
                <button
                  onClick={() => setCompareNormal((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                    compareNormal
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Compare Normal
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
                  aria-label="Zoom out"
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono tabular-nums w-11 text-center text-slate-600 dark:text-slate-300">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom((z) => Math.min(2.4, z + 0.15))}
                  aria-label="Zoom in"
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setBrightness(100);
                    setContrast(108);
                    setZoom(1);
                  }}
                  aria-label="Reset controls"
                  className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {compareNormal ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-black p-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-emerald-300 px-1">
                    NORMAL · {activeScan.normalLabel}
                  </div>
                  <div className={`relative w-full ${activeScan.aspectClass} overflow-hidden rounded-lg bg-black`}>
                    <img
                      src={activeScan.normalUrl}
                      alt={activeScan.normalLabel}
                      referrerPolicy="no-referrer"
                      style={{ filter: imgFilter }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-rose-300 px-1">
                    ABNORMAL · {activeScan.shortLabel}
                  </div>
                  <div className={`relative w-full ${activeScan.aspectClass} overflow-hidden rounded-lg bg-black`}>
                    <img
                      src={activeScan.imageUrl}
                      alt={activeScan.alt}
                      referrerPolicy="no-referrer"
                      style={{ filter: imgFilter }}
                      className="w-full h-full object-contain"
                    />
                    {showPins &&
                      activeScan.findings.map((f, idx) => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedPinId(f.id)}
                          style={{ left: `${f.x}%`, top: `${f.y}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center cursor-pointer ${
                            activePin?.id === f.id
                              ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/35 z-20'
                              : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 z-10'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden bg-black p-3 flex items-center justify-center min-h-[380px]">
                <div
                  className={`relative w-full max-w-[500px] ${activeScan.aspectClass} transition-transform duration-150 overflow-hidden rounded-lg`}
                  style={{ transform: `scale(${zoom})` }}
                >
                  <img
                    src={activeScan.imageUrl}
                    alt={activeScan.alt}
                    referrerPolicy="no-referrer"
                    style={{ filter: imgFilter }}
                    className="w-full h-full object-contain"
                  />
                  {showPins &&
                    activeScan.findings.map((f, idx) => (
                      <button
                        key={f.id}
                        onClick={() => setSelectedPinId(f.id)}
                        style={{ left: `${f.x}%`, top: `${f.y}%` }}
                        aria-label={f.label}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center cursor-pointer ${
                          activePin?.id === f.id
                            ? 'w-6 h-6 bg-rose-500 text-white ring-4 ring-rose-500/40 scale-110 z-20'
                            : 'w-5 h-5 bg-black/80 text-rose-200 border border-rose-400 hover:scale-125 z-10'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                </div>
                <div className="pointer-events-none absolute top-3 left-3 text-[11px] font-mono text-rose-200 bg-black/70 px-2.5 py-1 rounded">
                  {activeScan.modality} · {activeScan.shortLabel}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Brightness</span>
                  <span className="font-mono tabular-nums">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={150}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="clinical-slider w-full"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Contrast</span>
                  <span className="font-mono tabular-nums">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min={70}
                  max={180}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="clinical-slider w-full"
                />
              </label>
            </div>
          </div>

          {/* Teaching Details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                {activeScan.modality} · {activeScan.subtitle}
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                {activeScan.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeScan.summary}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Key Imaging Findings
              </div>
              {activeScan.findings.map((f, idx) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedPinId(f.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors border ${
                    activePin?.id === f.id
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-900 dark:text-rose-100'
                      : 'border-slate-200/80 dark:border-[#1E2735] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#151D29]'
                  }`}
                >
                  <div className="font-medium">
                    <span className="font-mono text-[10px] mr-2 text-rose-500">{idx + 1}.</span>
                    {f.label}
                  </div>
                  {activePin?.id === f.id && (
                    <p className="mt-1 text-[11px] opacity-90 leading-relaxed pl-5">
                      {f.note}
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 text-xs space-y-1">
              <div className="font-semibold text-amber-800 dark:text-amber-300">
                Clinical Pearl
              </div>
              <p className="text-amber-950/80 dark:text-amber-100/80 leading-relaxed">
                {activeScan.teachingPearl}
              </p>
            </div>

            <div className="text-xs space-y-1">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                Differentials to Consider
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeScan.keyDifferentials.join(' · ')}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Full Visual Grid of All 22 Abdominal Abnormalities */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Browse All Conditions ({filtered.length})
          </span>
          <span>Click any scan to inspect &amp; compare normal</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map((item) => {
            const active = item.id === activeScan?.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  handleSelectScan(item);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group rounded-xl overflow-hidden text-left border transition-all cursor-pointer bg-white dark:bg-[#10151D] ${
                  active
                    ? 'border-rose-500 ring-2 ring-rose-500/30'
                    : 'border-slate-200 dark:border-[#1C2430] hover:border-rose-400/60'
                }`}
              >
                <div className="relative aspect-[4/3] bg-black overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="absolute top-2 left-2 text-[10px] font-mono text-white bg-black/75 px-1.5 py-0.5 rounded">
                    {item.modality}
                  </span>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {item.shortLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {item.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
