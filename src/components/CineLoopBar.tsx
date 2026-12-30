import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat,
  Snowflake,
} from 'lucide-react';
import type { CineFrame } from '../types';

export type CineLoopMode = 'bounce' | 'repeat';

interface CineLoopBarProps {
  frames: CineFrame[];
  /** Continuous floating-point position 0 .. frames.length - 1 */
  position: number;
  playing: boolean;
  isFrozen: boolean;
  speed: number;
  loopMode: CineLoopMode;
  modality: 'CT' | 'MRI';
  filterStyle?: string;
  onTogglePlay: () => void;
  onToggleFreeze: () => void;
  onSeek: (pos: number) => void;
  onChangeSpeed: (speed: number) => void;
  onToggleLoopMode: () => void;
}

const SPEEDS = [
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '2×', value: 2 },
];

export const CineLoopBar: React.FC<CineLoopBarProps> = ({
  frames,
  position,
  playing,
  isFrozen,
  speed,
  loopMode,
  modality,
  filterStyle,
  onTogglePlay,
  onToggleFreeze,
  onSeek,
  onChangeSpeed,
  onToggleLoopMode,
}) => {
  const nearestIdx = Math.max(0, Math.min(frames.length - 1, Math.round(position)));
  const active = frames[nearestIdx] ?? frames[0];
  if (!active) return null;

  const step = (delta: number) => {
    const next = Math.max(0, Math.min(frames.length - 1, nearestIdx + delta));
    onSeek(next);
  };

  // Realistic simulated table / slice coordinate readout
  const mmCoord =
    modality === 'CT'
      ? `Z ${Math.round(140 - (position / Math.max(1, frames.length - 1)) * 120)} mm`
      : `Pos ${Math.round(-28 + (position / Math.max(1, frames.length - 1)) * 64) >= 0 ? '+' : ''}${Math.round(
          -28 + (position / Math.max(1, frames.length - 1)) * 64
        )} mm`;

  return (
    <div className="p-3.5 rounded-xl bg-white dark:bg-[#10151D] border border-slate-200 dark:border-[#1C2430] space-y-3">
      {/* Main playback & Freeze row */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => step(-1)}
            disabled={nearestIdx <= 0}
            aria-label="Previous slice"
            className="p-1.5 rounded-md border border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              playing && !isFrozen
                ? 'bg-cyan-600 text-white hover:bg-cyan-500'
                : 'bg-slate-900 dark:bg-[#1D2636] text-white hover:bg-slate-800 dark:hover:bg-[#263247]'
            }`}
          >
            {playing && !isFrozen ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing && !isFrozen ? 'Pause' : 'Cine Loop'}</span>
          </button>

          <button
            onClick={onToggleFreeze}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
              isFrozen
                ? 'bg-amber-600 border-amber-600 text-white hover:bg-amber-500'
                : 'border-slate-200 dark:border-[#232D3D] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
            }`}
            title="Freeze current slice (Spacebar)"
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>{isFrozen ? 'Resume' : 'Freeze'}</span>
          </button>

          <button
            onClick={() => step(1)}
            disabled={nearestIdx >= frames.length - 1}
            aria-label="Next slice"
            className="p-1.5 rounded-md border border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161E2A] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <input
          type="range"
          min={0}
          max={frames.length - 1}
          step={0.02}
          value={position}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Continuous cine slice position"
          className="clinical-slider flex-1 min-w-[100px]"
        />

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center rounded-md border border-slate-200 dark:border-[#232D3D] overflow-hidden">
            {SPEEDS.map((s) => (
              <button
                key={s.value}
                onClick={() => onChangeSpeed(s.value)}
                className={`px-2 py-1 text-[10px] font-mono tabular-nums cursor-pointer transition-colors ${
                  speed === s.value
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161E2A]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={onToggleLoopMode}
            title={loopMode === 'bounce' ? 'Bounce (up & down)' : 'Wrap loop'}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded-md border cursor-pointer transition-colors ${
              loopMode === 'bounce'
                ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300'
                : 'border-slate-200 dark:border-[#232D3D] text-slate-600 dark:text-slate-400'
            }`}
          >
            <Repeat className="w-3 h-3" />
            <span>{loopMode === 'bounce' ? 'Bounce' : 'Wrap'}</span>
          </button>

          <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 w-[60px] text-right">
            {mmCoord}
          </span>
        </div>
      </div>

      {/* Real slice thumbnail strip */}
      <div className="grid grid-cols-4 gap-2">
        {frames.map((frame, idx) => {
          const isCurrent = idx === nearestIdx;
          return (
            <button
              key={frame.label}
              onClick={() => onSeek(idx)}
              className={`group text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                isCurrent
                  ? isFrozen
                    ? 'border-amber-500 ring-2 ring-amber-500/30 bg-slate-900'
                    : 'border-cyan-500 ring-2 ring-cyan-500/30 bg-slate-900'
                  : 'border-slate-200 dark:border-[#232D3D] bg-black/90 hover:border-cyan-500/50 opacity-75 hover:opacity-100'
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-black">
                <img
                  src={frame.url}
                  alt={frame.label}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain"
                  style={{ filter: filterStyle }}
                />
                <span className="absolute top-1 left-1 text-[9px] font-mono tabular-nums bg-black/75 text-cyan-200 px-1 rounded">
                  S{idx + 1}
                </span>
              </div>
              <div className="px-1.5 py-1 bg-slate-50 dark:bg-[#0D121A] border-t border-slate-200 dark:border-[#1E2735]">
                <div className="text-[10px] font-medium text-slate-800 dark:text-slate-200 truncate">
                  {frame.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Current anatomical level readout */}
      <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 leading-snug pt-0.5 border-t border-slate-100 dark:border-[#1C2430]">
        <span
          className={`font-mono shrink-0 ${
            isFrozen ? 'text-amber-700 dark:text-amber-400' : 'text-cyan-700 dark:text-cyan-400'
          }`}
        >
          {isFrozen ? 'FROZEN · ' : ''}
          {active.level}
        </span>
        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
        <span className="truncate sm:whitespace-normal">{active.summary}</span>
      </div>
    </div>
  );
};
