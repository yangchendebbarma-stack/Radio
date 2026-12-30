import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Droplets,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Syringe,
  AlertTriangle,
} from 'lucide-react';
import type { SimulatorTab } from '../types';
import kneeArthroscopyPhoto from '../assets/images/photo_knee_arthroscopy_real_1798595080849.jpg';
import shoulderArthroscopyPhoto from '../assets/images/photo_shoulder_arthroscopy_real_1798595082282.jpg';

export const SimulatorsView: React.FC = () => {
  const [tab, setTab] = useState<SimulatorTab>('ultrasound');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#1C2430] pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
            Interactive Modality Simulators
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Practice transducer positioning, fluoroscopic C-arm angulation, and joint arthroscopy hands-on.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#121822] overflow-x-auto">
          {[
            { id: 'ultrasound' as SimulatorTab, label: 'Ultrasound & Echo' },
            { id: 'angiography' as SimulatorTab, label: 'Coronary Angiography' },
            { id: 'arthroscopy' as SimulatorTab, label: 'Arthroscopy' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-white dark:bg-[#1D2636] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'ultrasound' && <UltrasoundSimulator />}
      {tab === 'angiography' && <AngiographySimulator />}
      {tab === 'arthroscopy' && <ArthroscopySimulator />}
    </div>
  );
};

/* ============================================================
   1. ULTRASOUND & ECHOCARDIOGRAPHY PROBE SIMULATOR
============================================================ */
interface UsWindow {
  id: string;
  label: string;
  shortLabel: string;
  x: number; // % on torso diagram
  y: number;
  probeFreq: string;
  targetDepth: number;
  description: string;
  landmarks: string[];
}

const US_WINDOWS: UsWindow[] = [
  {
    id: 'plax',
    label: 'Parasternal Long Axis (PLAX)',
    shortLabel: 'PLAX',
    x: 56,
    y: 35,
    probeFreq: '2.5 MHz Phased Array',
    targetDepth: 16,
    description:
      'Place probe at left 3rd–4th intercostal space with marker aimed toward the patient’s right shoulder.',
    landmarks: ['Right Ventricle (anterior)', 'IV Septum & LV Cavity', 'Mitral & Aortic Valves', 'Left Atrium & Descending Aorta'],
  },
  {
    id: 'a4c',
    label: 'Apical 4-Chamber (A4C)',
    shortLabel: 'A4C',
    x: 62,
    y: 44,
    probeFreq: '2.5 MHz Phased Array',
    targetDepth: 16,
    description:
      'Position transducer at the point of maximal impulse (5th intercostal space, mid-clavicular line).',
    landmarks: ['RV & LV Apices', 'Interventricular Septum', 'Tricuspid & Mitral Valves', 'Right & Left Atria'],
  },
  {
    id: 'morrison',
    label: 'Hepatic / Morrison’s Pouch (RUQ)',
    shortLabel: 'RUQ / Liver',
    x: 34,
    y: 52,
    probeFreq: '3.5 MHz Curvilinear',
    targetDepth: 18,
    description:
      'FAST exam right upper quadrant coronal view inspecting the hepatorenal recess for free intraperitoneal fluid.',
    landmarks: ['Right Hepatic Lobe', 'Bright Echogenic Diaphragm', 'Morrison’s Pouch', 'Right Renal Cortex & Sinus'],
  },
  {
    id: 'spleen',
    label: 'Splenorenal Recess (LUQ)',
    shortLabel: 'LUQ / Spleen',
    x: 69,
    y: 54,
    probeFreq: '3.5 MHz Curvilinear',
    targetDepth: 18,
    description:
      'Posterior axillary line scan between lower ribs to evaluate the spleen and left subdiaphragmatic space.',
    landmarks: ['Homogeneous Spleen', 'Splenic Hilum', 'Left Kidney', 'Curved Diaphragm'],
  },
  {
    id: 'carotid',
    label: 'Right Common Carotid Artery',
    shortLabel: 'Carotid',
    x: 45,
    y: 16,
    probeFreq: '10 MHz Linear Array',
    targetDepth: 5,
    description:
      'High-frequency transverse neck sweep comparing the thick-walled pulsatile carotid with the compressible jugular vein.',
    landmarks: ['Common Carotid Artery', 'Internal Jugular Vein', 'Sternocleidomastoid Muscle', 'Carotid Intima-Media'],
  },
];

export const UltrasoundSimulator: React.FC = () => {
  const [probePos, setProbePos] = useState({ x: 56, y: 35 });
  const [gain, setGain] = useState(64);
  const [depth, setDepth] = useState(16);
  const [tilt, setTilt] = useState(0);
  const [doppler, setDoppler] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [draggingProbe, setDraggingProbe] = useState(false);

  const torsoRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Determine nearest acoustic window
  const nearest = US_WINDOWS.reduce(
    (best, win) => {
      const dist = Math.hypot(win.x - probePos.x, win.y - probePos.y);
      return dist < best.dist ? { win, dist } : best;
    },
    { win: US_WINDOWS[0], dist: Infinity }
  );

  const signalQuality = Math.max(0, Math.min(100, Math.round(100 - nearest.dist * 3.8)));

  const updateProbeFromPointer = (clientX: number, clientY: number) => {
    const rect = torsoRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(20, Math.min(80, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(10, Math.min(86, ((clientY - rect.top) / rect.height) * 100));
    setProbePos({ x, y });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const renderFrame = () => {
      if (!frozen) phase += 0.045;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#030508';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      // Clip to realistic phased/curvilinear ultrasound sector beam
      const topWidth = nearest.win.id === 'carotid' ? 210 : 36;
      ctx.beginPath();
      ctx.moveTo(w / 2 - topWidth / 2, 24);
      ctx.lineTo(w / 2 - 210, h - 30);
      ctx.quadraticCurveTo(w / 2, h + 4, w / 2 + 210, h - 30);
      ctx.lineTo(w / 2 + topWidth / 2, 24);
      ctx.closePath();
      ctx.clip();

      // Base acoustic gain gradient
      const gFactor = gain / 100;
      const bgGrad = ctx.createRadialGradient(w / 2, 24, 15, w / 2, h * 0.65, h * 0.95);
      const q = 0.25 + (signalQuality / 100) * 0.75;
      bgGrad.addColorStop(0, `rgba(110,126,142,${0.48 * gFactor * q})`);
      bgGrad.addColorStop(0.55, `rgba(42,52,64,${0.42 * gFactor * q})`);
      bgGrad.addColorStop(1, `rgba(10,14,20,${0.85 * gFactor})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle sector tilt & depth scale transform
      const depthScale = 16 / depth;
      ctx.translate(w / 2, 28);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.scale(depthScale, depthScale);
      ctx.translate(-w / 2, -28);

      const beat = Math.sin(phase) * 0.5 + 0.5;
      const activeId = nearest.win.id;
      const echoAlpha = Math.max(0.18, (signalQuality / 100) * gFactor * 1.15);

      if (activeId === 'plax') {
        // RV anterior wall
        ctx.fillStyle = '#05070a';
        ctx.strokeStyle = `rgba(176,192,208,${echoAlpha})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(260, 128, 86, 22, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Septum
        ctx.strokeStyle = `rgba(215,226,236,${echoAlpha})`;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(155, 165);
        ctx.quadraticCurveTo(235, 140 + beat * 8, 305, 162);
        ctx.stroke();

        // LV cavity contracting
        ctx.fillStyle = '#030508';
        ctx.beginPath();
        ctx.ellipse(215, 210, 74 - beat * 12, 34 - beat * 8, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(162,178,195,${echoAlpha})`;
        ctx.lineWidth = 5;
        ctx.stroke();

        // Mitral valve leaflets fluttering
        ctx.strokeStyle = `rgba(240,245,250,${echoAlpha})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(286, 178);
        ctx.lineTo(260 + beat * 14, 196 + beat * 10);
        ctx.moveTo(282, 234);
        ctx.lineTo(264 + beat * 12, 214 - beat * 8);
        ctx.stroke();

        // Left atrium
        ctx.fillStyle = '#04060a';
        ctx.beginPath();
        ctx.ellipse(340, 218, 48, 34 + beat * 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(155,170,185,${echoAlpha})`;
        ctx.lineWidth = 5;
        ctx.stroke();

        // Aortic outflow
        ctx.strokeStyle = `rgba(205,216,226,${echoAlpha})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(304, 148);
        ctx.lineTo(372, 130);
        ctx.moveTo(302, 186);
        ctx.lineTo(374, 172);
        ctx.stroke();

        // Descending aorta
        ctx.fillStyle = '#040609';
        ctx.beginPath();
        ctx.arc(312, 290, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(180,194,210,${echoAlpha})`;
        ctx.lineWidth = 4;
        ctx.stroke();

        if (doppler) {
          const dGrad = ctx.createRadialGradient(272, 204, 4, 272, 204, 44);
          dGrad.addColorStop(0, `rgba(${beat > 0.5 ? '239,68,68' : '14,165,233'},0.68)`);
          dGrad.addColorStop(1, 'rgba(14,165,233,0)');
          ctx.fillStyle = dGrad;
          ctx.fillRect(220, 160, 110, 90);
        }
      } else if (activeId === 'a4c') {
        // 4-chamber heart outline
        const squeeze = beat * 10;
        ctx.strokeStyle = `rgba(205,216,228,${echoAlpha})`;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(270, 90);
        ctx.quadraticCurveTo(185 + squeeze, 210, 215, 315);
        ctx.lineTo(335, 315);
        ctx.quadraticCurveTo(360 - squeeze, 210, 270, 90);
        ctx.closePath();
        ctx.fillStyle = '#05070a';
        ctx.fill();
        ctx.stroke();

        // Septum
        ctx.beginPath();
        ctx.moveTo(270, 94);
        ctx.lineTo(272, 312);
        ctx.strokeStyle = `rgba(220,230,240,${echoAlpha})`;
        ctx.lineWidth = 9;
        ctx.stroke();

        // Atrial-ventricular valves
        ctx.strokeStyle = `rgba(235,242,248,${echoAlpha})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(205, 224);
        ctx.lineTo(270, 220 + beat * 12);
        ctx.moveTo(335, 224);
        ctx.lineTo(272, 220 + beat * 12);
        ctx.stroke();

        if (doppler) {
          ctx.fillStyle = `rgba(56,189,248,${0.32 + beat * 0.25})`;
          ctx.beginPath();
          ctx.ellipse(298, 200, 20, 38, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(244,63,94,${0.28 + (1 - beat) * 0.2})`;
          ctx.beginPath();
          ctx.ellipse(242, 195, 18, 34, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (activeId === 'morrison' || activeId === 'spleen') {
        // Homogeneous parenchyma (liver or spleen)
        ctx.fillStyle = `rgba(128,142,158,${echoAlpha * 0.55})`;
        ctx.beginPath();
        ctx.ellipse(215, 190, 95, 76, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Bright curved diaphragm
        ctx.strokeStyle = `rgba(242,246,250,${echoAlpha})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(118, 128);
        ctx.quadraticCurveTo(185, 232, 340, 260);
        ctx.stroke();

        // Kidney
        ctx.fillStyle = `rgba(60,70,82,${echoAlpha * 0.85})`;
        ctx.strokeStyle = `rgba(182,194,208,${echoAlpha})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(318, 192, 62, 38, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Echogenic central renal sinus fat
        ctx.fillStyle = `rgba(220,228,236,${echoAlpha * 0.85})`;
        ctx.beginPath();
        ctx.ellipse(318, 192, 28, 14, 0.25, 0, Math.PI * 2);
        ctx.fill();

        // Morrison's pouch interface line
        ctx.strokeStyle = `rgba(245,158,11,${echoAlpha * 0.45})`;
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(260, 140);
        ctx.quadraticCurveTo(275, 185, 285, 228);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Carotid linear transverse view
        ctx.fillStyle = `rgba(98,110,124,${echoAlpha * 0.5})`;
        ctx.fillRect(95, 78, 350, 44);
        // Carotid artery (circular, pulsatile)
        ctx.fillStyle = '#04060a';
        ctx.beginPath();
        ctx.arc(230, 196, 30 + beat * 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(226,232,240,${echoAlpha})`;
        ctx.lineWidth = 5;
        ctx.stroke();
        // Internal jugular vein (oval)
        ctx.fillStyle = '#04060a';
        ctx.beginPath();
        ctx.ellipse(322, 184, 38, 22, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(170,184,198,${echoAlpha * 0.8})`;
        ctx.lineWidth = 3;
        ctx.stroke();

        if (doppler) {
          ctx.fillStyle = `rgba(239,68,68,${0.45 + beat * 0.3})`;
          ctx.beginPath();
          ctx.arc(230, 196, 26 + beat * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(14,165,233,0.42)';
          ctx.beginPath();
          ctx.ellipse(322, 184, 34, 18, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Authentic dynamic ultrasound speckle dots
      const speckleCount = 240;
      for (let i = 0; i < speckleCount; i++) {
        const sx = ((i * 97.3 + (frozen ? 0 : phase * 40)) % 460) + 40;
        const sy = ((i * 53.7) % 310) + 32;
        ctx.fillStyle = `rgba(225,235,245,${0.04 + (i % 5) * 0.015 * gFactor})`;
        ctx.fillRect(sx, sy, 2, 1.5);
      }

      ctx.restore();

      // Depth ruler ticks along right margin of sector
      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      ctx.fillStyle = 'rgba(203,213,225,0.72)';
      ctx.font = '10px "IBM Plex Mono", monospace';
      for (let cm = 2; cm <= depth; cm += depth <= 8 ? 1 : 4) {
        const yTick = 26 + (cm / depth) * (h - 62);
        ctx.beginPath();
        ctx.moveTo(w - 28, yTick);
        ctx.lineTo(w - 18, yTick);
        ctx.stroke();
        ctx.fillText(`${cm}`, w - 45, yTick + 3);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [nearest.win.id, gain, depth, tilt, doppler, frozen, signalQuality]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interactive Patient Acoustic Windows */}
      <div className="lg:col-span-4 space-y-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Drag Virtual Probe
            </span>
            <button
              onClick={() => setShowGuides((v) => !v)}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 inline-flex items-center gap-1 cursor-pointer"
            >
              {showGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Guides</span>
            </button>
          </div>

          <div
            ref={torsoRef}
            onMouseDown={(e) => {
              setDraggingProbe(true);
              updateProbeFromPointer(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => {
              if (draggingProbe) updateProbeFromPointer(e.clientX, e.clientY);
            }}
            onMouseUp={() => setDraggingProbe(false)}
            onMouseLeave={() => setDraggingProbe(false)}
            className="relative w-full aspect-[3/4] max-h-[380px] mx-auto rounded-lg bg-slate-100 dark:bg-[#090D14] border border-slate-200 dark:border-[#1E2735] overflow-hidden cursor-crosshair select-none"
          >
            {/* Anatomical torso vector silhouette */}
            <svg viewBox="0 0 240 320" className="w-full h-full pointer-events-none">
              <g fill="none" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1.5">
                {/* Head & neck */}
                <ellipse cx="120" cy="36" rx="22" ry="26" />
                <path d="M104 60 L96 82 L144 82 L136 60" />
                {/* Shoulders & torso */}
                <path d="M96 82 Q44 88 38 124 L42 290 Q120 304 198 290 L202 124 Q196 88 144 82" />
                {/* Subtle ribcage lines */}
                <path d="M72 115 Q120 132 168 115 M68 138 Q120 154 172 138 M70 162 Q120 176 170 162" opacity="0.45" />
                {/* Cardiac outline */}
                <ellipse cx="134" cy="128" rx="24" ry="28" fill="rgba(6,182,212,0.06)" stroke="rgba(6,182,212,0.28)" />
                {/* Liver & spleen hints */}
                <path d="M74 166 Q104 156 118 178 L82 204 Z" fill="rgba(148,163,184,0.08)" />
                <ellipse cx="164" cy="176" rx="14" ry="22" fill="rgba(148,163,184,0.08)" />
              </g>
            </svg>

            {/* Acoustic window snap buttons */}
            {showGuides &&
              US_WINDOWS.map((win) => (
                <button
                  key={win.id}
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setProbePos({ x: win.x, y: win.y });
                    setDepth(win.targetDepth);
                  }}
                  style={{ left: `${win.x}%`, top: `${win.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    nearest.win.id === win.id
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-900 dark:text-cyan-200'
                      : 'bg-white/80 dark:bg-black/65 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {win.shortLabel}
                </button>
              ))}

            {/* Draggable probe puck */}
            <div
              style={{ left: `${probePos.x}%`, top: `${probePos.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-8 h-3.5 rounded-full bg-cyan-500 border-2 border-white shadow-lg"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {US_WINDOWS.map((win) => (
              <button
                key={win.id}
                onClick={() => {
                  setProbePos({ x: win.x, y: win.y });
                  setDepth(win.targetDepth);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  nearest.win.id === win.id
                    ? 'bg-cyan-600 border-cyan-600 text-white'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                {win.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Live B-Mode Display & Probe Controls */}
      <div className="lg:col-span-8 space-y-4">
        <div className="relative rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735]">
          <canvas
            ref={canvasRef}
            width={540}
            height={380}
            className="w-full h-[360px] sm:h-[400px] block"
          />

          <div className="pointer-events-none absolute top-3 left-3 text-[11px] font-mono text-cyan-200 bg-black/55 px-2.5 py-1.5 rounded space-y-0.5 tabular-nums">
            <div>{nearest.win.label}</div>
            <div className="text-slate-300">
              {nearest.win.probeFreq} · Depth {depth} cm · Gain {gain} dB
            </div>
          </div>

          <div className="pointer-events-none absolute top-3 right-3 text-[11px] font-mono tabular-nums bg-black/55 px-2.5 py-1.5 rounded text-slate-200">
            Acoustic Contact: {signalQuality}%
          </div>
        </div>

        {/* Transducer Controls */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <label className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Gain</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">{gain} dB</span>
            </div>
            <input
              type="range"
              min={25}
              max={100}
              value={gain}
              onChange={(e) => setGain(Number(e.target.value))}
              className="clinical-slider w-full"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Depth</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">{depth} cm</span>
            </div>
            <input
              type="range"
              min={5}
              max={24}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
              className="clinical-slider w-full"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Probe Tilt</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">{tilt}°</span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              value={tilt}
              onChange={(e) => setTilt(Number(e.target.value))}
              className="clinical-slider w-full"
            />
          </label>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDoppler((d) => !d)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                doppler
                  ? 'bg-cyan-600 border-cyan-600 text-white'
                  : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Doppler</span>
            </button>
            <button
              onClick={() => setFrozen((f) => !f)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                frozen
                  ? 'bg-amber-600 border-amber-600 text-white'
                  : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
              }`}
            >
              {frozen ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{frozen ? 'Live' : 'Freeze'}</span>
            </button>
          </div>
        </div>

        {/* Active Window Orientation & Landmarks */}
        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Window Guidance
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {nearest.win.description}
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Key Visible Landmarks
            </div>
            <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-600 dark:text-slate-400">
              {nearest.win.landmarks.map((lm, i) => (
                <div key={lm} className="truncate">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-1.5">{i + 1}.</span>
                  {lm}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   2. CORONARY ANGIOGRAPHY 3D C-ARM SIMULATOR
============================================================ */
interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface VesselSegment {
  name: string;
  points: Vec3[];
  width: number;
  stenosisAt?: { index: number; label: string; pct: number };
}

const CORONARY_VESSELS: VesselSegment[] = [
  {
    name: 'LMCA',
    width: 9,
    points: [
      { x: -12, y: -95, z: 10 },
      { x: -2, y: -82, z: 16 },
      { x: 10, y: -68, z: 22 },
    ],
  },
  {
    name: 'LAD',
    width: 6.5,
    stenosisAt: { index: 3, label: 'Mid-LAD Stenosis', pct: 85 },
    points: [
      { x: 10, y: -68, z: 22 },
      { x: 24, y: -38, z: 38 },
      { x: 32, y: -2, z: 46 },
      { x: 38, y: 36, z: 40 },
      { x: 32, y: 74, z: 24 },
      { x: 18, y: 102, z: 4 },
    ],
  },
  {
    name: 'D1 Diagonal',
    width: 3.8,
    points: [
      { x: 24, y: -38, z: 38 },
      { x: 58, y: -12, z: 30 },
      { x: 86, y: 14, z: 12 },
    ],
  },
  {
    name: 'D2 Diagonal',
    width: 3.2,
    points: [
      { x: 32, y: -2, z: 46 },
      { x: 66, y: 26, z: 28 },
      { x: 88, y: 58, z: 6 },
    ],
  },
  {
    name: 'LCx',
    width: 5.8,
    points: [
      { x: 10, y: -68, z: 22 },
      { x: -24, y: -56, z: -2 },
      { x: -56, y: -26, z: -24 },
      { x: -64, y: 18, z: -36 },
      { x: -52, y: 62, z: -38 },
    ],
  },
  {
    name: 'OM1 Marginal',
    width: 3.6,
    points: [
      { x: -56, y: -26, z: -24 },
      { x: -82, y: 12, z: -8 },
      { x: -94, y: 52, z: 10 },
    ],
  },
  {
    name: 'RCA',
    width: 6.2,
    stenosisAt: { index: 2, label: 'Proximal RCA Lesion', pct: 70 },
    points: [
      { x: -26, y: -88, z: -8 },
      { x: -62, y: -68, z: -48 },
      { x: -78, y: -20, z: -64 },
      { x: -66, y: 34, z: -56 },
      { x: -22, y: 68, z: -36 },
      { x: 14, y: 78, z: -18 },
    ],
  },
];

const ANGIO_PRESETS = [
  { label: 'RAO 30° Caudal 25°', laoRao: -30, cranCaud: -25, note: 'Opens LAD / LCx proximal bifurcation and obtuse marginals.' },
  { label: 'Spider (LAO 45° Caudal 30°)', laoRao: 45, cranCaud: -30, note: 'Gold-standard view for Left Main stem & trifurcation.' },
  { label: 'LAO 45° Cranial 25°', laoRao: 45, cranCaud: 25, note: 'Separates mid-LAD from diagonals cleanly.' },
  { label: 'AP Cranial 35°', laoRao: 0, cranCaud: 35, note: 'Optimal for mid/distal LAD and septal perforators.' },
  { label: 'LAO 40° (RCA View)', laoRao: 40, cranCaud: 0, note: 'Displays the classic C-shaped right coronary artery.' },
];

export const AngiographySimulator: React.FC = () => {
  const [laoRao, setLaoRao] = useState(-30);
  const [cranCaud, setCranCaud] = useState(-25);
  const [showStenosis, setShowStenosis] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [contrastProgress, setContrastProgress] = useState(1);
  const [injecting, setInjecting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerInjection = () => {
    setInjecting(true);
    setContrastProgress(0);
    const start = performance.now();
    const duration = 2200;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setContrastProgress(t);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        setInjecting(false);
      }
    };
    window.requestAnimationFrame(step);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const yaw = (laoRao * Math.PI) / 180;
    const pitch = (cranCaud * Math.PI) / 180;

    const project = (v: Vec3) => {
      // Rotate Y (LAO/RAO)
      const x1 = v.x * Math.cos(yaw) + v.z * Math.sin(yaw);
      const z1 = -v.x * Math.sin(yaw) + v.z * Math.cos(yaw);
      // Rotate X (Cranial/Caudal)
      const y2 = v.y * Math.cos(pitch) - z1 * Math.sin(pitch);
      const z2 = v.y * Math.sin(pitch) + z1 * Math.cos(pitch);
      const fov = 420;
      const scale = fov / (fov + z2 + 90);
      return {
        x: w / 2 + x1 * scale * 1.45,
        y: h / 2 + y2 * scale * 1.45,
        scale,
      };
    };

    // Fluoroscopy background
    const bg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62);
    bg.addColorStop(0, '#36414f');
    bg.addColorStop(0.68, '#1a2029');
    bg.addColorStop(1, '#090c11');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle myocardial silhouette
    ctx.fillStyle = 'rgba(20, 26, 34, 0.45)';
    ctx.beginPath();
    ctx.ellipse(w / 2 - 4, h / 2 + 12, 130, 145, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Draw guide catheter
    const ostium = project({ x: -12, y: -95, z: 10 });
    ctx.strokeStyle = 'rgba(10,12,16,0.92)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 18, 0);
    ctx.quadraticCurveTo(ostium.x - 16, ostium.y - 38, ostium.x, ostium.y);
    ctx.stroke();

    // Draw vessels with animated contrast fill
    CORONARY_VESSELS.forEach((vessel) => {
      const projected = vessel.points.map(project);
      const totalSegs = projected.length - 1;
      const activeSegs = totalSegs * contrastProgress;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < totalSegs; i++) {
        if (i >= activeSegs) break;
        const t = Math.min(1, activeSegs - i);
        const p0 = projected[i];
        const p1 = projected[i + 1];
        const ex = p0.x + (p1.x - p0.x) * t;
        const ey = p0.y + (p1.y - p0.y) * t;

        const hasStenosis = showStenosis && vessel.stenosisAt && vessel.stenosisAt.index === i;
        ctx.strokeStyle = '#07090d';
        ctx.lineWidth = hasStenosis
          ? vessel.width * p0.scale * 0.35
          : Math.max(1.8, vessel.width * p0.scale * (1 - i * 0.1));

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        if (hasStenosis && t > 0.6) {
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc((p0.x + p1.x) / 2, (p0.y + p1.y) / 2, 11, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#fecdd3';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText(
            `${vessel.stenosisAt!.pct}%`,
            (p0.x + p1.x) / 2 + 15,
            (p0.y + p1.y) / 2 + 4
          );
        }
      }

      if (showLabels && contrastProgress > 0.55) {
        const mid = projected[Math.floor(projected.length / 2)];
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText(vessel.name, mid.x + 8, mid.y - 6);
      }
    });
  }, [laoRao, cranCaud, showStenosis, showLabels, contrastProgress]);

  const laoLabel = laoRao === 0 ? 'AP' : laoRao > 0 ? `LAO ${laoRao}°` : `RAO ${Math.abs(laoRao)}°`;
  const cranLabel =
    cranCaud === 0 ? '0°' : cranCaud > 0 ? `Cranial ${cranCaud}°` : `Caudal ${Math.abs(cranCaud)}°`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div className="relative rounded-xl overflow-hidden bg-[#090c11] border border-slate-300 dark:border-[#1E2735]">
          <canvas
            ref={canvasRef}
            width={680}
            height={420}
            className="w-full h-[360px] sm:h-[420px] block"
          />
          <div className="pointer-events-none absolute top-3 left-3 text-[11px] font-mono text-cyan-200 bg-black/55 px-2.5 py-1.5 rounded tabular-nums">
            C-Arm: {laoLabel} · {cranLabel}
          </div>
          <div className="pointer-events-none absolute top-3 right-3 text-[11px] font-mono text-slate-200 bg-black/55 px-2.5 py-1.5 rounded">
            {injecting ? 'Injecting Contrast...' : showStenosis ? 'CAD Pathology Overlay Active' : 'Normal Coronary Tree'}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {ANGIO_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setLaoRao(p.laoRao);
                setCranCaud(p.cranCaud);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                laoRao === p.laoRao && cranCaud === p.cranCaud
                  ? 'bg-cyan-600 border-cyan-600 text-white'
                  : 'bg-white dark:bg-[#10151D] border-slate-200 dark:border-[#1E2735] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-4">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            C-Arm Gantry Controls
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">RAO / LAO Angle</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{laoLabel}</span>
            </div>
            <input
              type="range"
              min={-60}
              max={60}
              value={laoRao}
              onChange={(e) => setLaoRao(Number(e.target.value))}
              className="clinical-slider w-full"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">Caudal / Cranial Angle</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{cranLabel}</span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={cranCaud}
              onChange={(e) => setCranCaud(Number(e.target.value))}
              className="clinical-slider w-full"
            />
          </label>

          <div className="space-y-2 pt-2">
            <button
              onClick={triggerInjection}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer"
            >
              <Syringe className="w-4 h-4" />
              <span>{injecting ? 'Opacifying Vessels...' : 'Inject Contrast Bolus'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowStenosis((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  showStenosis
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                    : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{showStenosis ? 'Hide CAD' : 'Show CAD'}</span>
              </button>

              <button
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] cursor-pointer"
              >
                {showLabels ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showLabels ? 'Hide Labels' : 'Labels'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2 text-xs">
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            Clinical Interpretation Guide
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Use <strong>Spider view (LAO 45° Caudal 30°)</strong> to open the left main bifurcation without foreshortening. Toggle <strong>Show CAD</strong> to simulate an 85% mid-LAD culprit lesion and a 70% proximal RCA plaque.
          </p>
          <button
            onClick={() => {
              setLaoRao(-30);
              setCranCaud(-25);
              setContrastProgress(1);
            }}
            className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline pt-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset gantry
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   3. ARTHROSCOPY JOINT SCOPE SIMULATOR
============================================================ */
interface JointStructure {
  id: string;
  name: string;
  x: number; // % inside scope scene
  y: number;
  note: string;
  tearNote?: string;
}

const JOINT_DATA: Record<
  'knee' | 'shoulder',
  { title: string; portal: string; photo: string; items: JointStructure[] }
> = {
  knee: {
    title: 'Right Knee — Anterolateral Portal',
    portal: '30° arthroscope looking into intercondylar notch',
    photo: kneeArthroscopyPhoto,
    items: [
      {
        id: 'acl-scope',
        name: 'Anterior Cruciate Ligament',
        x: 50,
        y: 56,
        note: 'Dense glistening striated collagen bundle running diagonally across the intercondylar notch.',
        tearNote: 'Frayed slack fibers with loss of femoral tension indicate complete mid-substance rupture.',
      },
      {
        id: 'medial-meniscus-scope',
        name: 'Medial Meniscus',
        x: 27,
        y: 70,
        note: 'Smooth crescentic fibrocartilage wedge hugging the tibial plateau with crisp free edge.',
        tearNote: 'Displaced bucket-handle flap tearing into the intercondylar notch.',
      },
      {
        id: 'femoral-condyle-scope',
        name: 'Articular Cartilage (Femoral Condyle)',
        x: 42,
        y: 24,
        note: 'Pearly white smooth hyaline surface without fibrillation or subchondral bone exposure.',
      },
      {
        id: 'lateral-meniscus-scope',
        name: 'Lateral Meniscus',
        x: 68,
        y: 74,
        note: 'Intact mobile shock absorber adjacent to the popliteus tendon hiatus.',
      },
    ],
  },
  shoulder: {
    title: 'Right Shoulder — Posterior Portal',
    portal: '30° arthroscope viewing glenohumeral joint',
    photo: shoulderArthroscopyPhoto,
    items: [
      {
        id: 'biceps-scope',
        name: 'Long Head of Biceps Tendon',
        x: 55,
        y: 22,
        note: 'Smooth rope-like tendon anchoring directly onto the superior glenoid labrum.',
        tearNote: 'SLAP II lesion: detachment of superior labrum and unstable biceps anchor.',
      },
      {
        id: 'labrum-scope',
        name: 'Glenoid Labrum Rim',
        x: 22,
        y: 54,
        note: 'Intact fibrocartilaginous bumper deepening the glenoid socket.',
      },
      {
        id: 'glenoid-fossa-scope',
        name: 'Glenoid Fossa Articular Surface',
        x: 32,
        y: 56,
        note: 'Smooth concave pearly cartilage cradling the humeral head.',
      },
      {
        id: 'humeral-head-scope',
        name: 'Humeral Head Articular Surface',
        x: 76,
        y: 60,
        note: 'Convex glistening cartilage gliding smoothly across the glenoid fossa.',
      },
    ],
  },
};

export const ArthroscopySimulator: React.FC = () => {
  const [joint, setJoint] = useState<'knee' | 'shoulder'>('knee');
  const [aim, setAim] = useState({ x: 50, y: 50 });
  const [pathology, setPathology] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('acl-scope');
  const [dragging, setDragging] = useState(false);
  const scopeRef = useRef<HTMLDivElement | null>(null);

  const info = JOINT_DATA[joint];
  const selected = info.items.find((i) => i.id === selectedId) ?? info.items[0];

  const moveAim = (clientX: number, clientY: number) => {
    const rect = scopeRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(18, Math.min(82, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(18, Math.min(82, ((clientY - rect.top) / rect.height) * 100));
    setAim({ x, y });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-4">
        <div
          ref={scopeRef}
          onMouseDown={(e) => {
            setDragging(true);
            moveAim(e.clientX, e.clientY);
          }}
          onMouseMove={(e) => {
            if (dragging) moveAim(e.clientX, e.clientY);
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
          className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-[#1E2735] cursor-crosshair select-none flex items-center justify-center"
        >
          {/* Synchronized inner transformed photograph + markers layer */}
          <div
            className="relative w-full h-full transition-transform duration-150 ease-out"
            style={{
              transform: `translate(${(50 - aim.x) * 0.4}%, ${(50 - aim.y) * 0.4}%) scale(1.16)`,
            }}
          >
            <img
              src={info.photo}
              alt={info.title}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pointer-events-none"
              style={{
                filter: pathology ? 'contrast(1.08) saturate(1.15)' : 'none',
              }}
            />

            {/* Subtle pathology highlight zone when Tear / Lesion simulation is toggled */}
            {pathology && (
              <div
                style={{
                  left: `${info.items[0].x}%`,
                  top: `${info.items[0].y}%`,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-dashed border-rose-400 bg-rose-500/15"
              />
            )}

            {/* Interactive structure hotspots locked directly onto real photo landmarks */}
            {info.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(item.id);
                }}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 transition-transform cursor-pointer z-10 ${
                  selected.id === item.id
                    ? 'bg-cyan-400 border-white scale-125'
                    : 'bg-black/65 border-cyan-300/85 hover:scale-110'
                }`}
                title={item.name}
              />
            ))}
          </div>

          {/* Soft endoscopic circular vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at center, transparent 42%, rgba(0,0,0,0.45) 64%, rgba(0,0,0,0.92) 78%)',
            }}
          />

          <div className="pointer-events-none absolute top-3 left-3 text-[11px] font-mono text-slate-200 bg-black/65 px-2.5 py-1 rounded z-20">
            {info.title} · {pathology ? 'Pathology View' : 'Normal Joint'}
          </div>
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] text-slate-300 bg-black/65 px-2.5 py-1 rounded whitespace-nowrap">
            Drag inside lens to steer scope
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151C28]">
            {(['knee', 'shoulder'] as const).map((j) => (
              <button
                key={j}
                onClick={() => {
                  setJoint(j);
                  setSelectedId(JOINT_DATA[j].items[0].id);
                  setAim({ x: 50, y: 48 });
                }}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                  joint === j
                    ? 'bg-white dark:bg-[#222D40] text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {j}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPathology((p) => !p)}
            className={`w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              pathology
                ? 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300'
                : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{pathology ? 'Show Normal Anatomy' : 'Simulate Tear / Lesion'}</span>
          </button>

          <div className="space-y-1 pt-1">
            {info.items.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setAim({ x: item.x, y: item.y });
                }}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                  selected.id === item.id
                    ? 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-2">
          <div className="text-xs font-mono text-cyan-700 dark:text-cyan-400">{info.portal}</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">{selected.name}</div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {pathology && selected.tearNote ? selected.tearNote : selected.note}
          </p>
        </div>
      </div>
    </div>
  );
};
