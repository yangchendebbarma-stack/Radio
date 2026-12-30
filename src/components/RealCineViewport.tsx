import React from 'react';
import type { CineFrame } from '../types';

interface RealCineViewportProps {
  frames: CineFrame[];
  /** Continuous slice position from 0 .. frames.length - 1 */
  position: number;
  filterStyle?: string;
  modality: 'CT' | 'MRI';
  isFrozen: boolean;
  playing: boolean;
  /** Optional fallback single image when frames array is empty */
  fallbackUrl?: string;
  fallbackAlt: string;
}

export const RealCineViewport: React.FC<RealCineViewportProps> = ({
  frames,
  position,
  filterStyle,
  modality,
  isFrozen,
  playing,
  fallbackUrl,
  fallbackAlt,
}) => {
  if (frames.length <= 1) {
    const src = frames[0]?.url || fallbackUrl;
    return (
      <div className="relative w-full h-full bg-black overflow-hidden">
        {src && (
          <img
            src={src}
            alt={fallbackAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-contain select-none"
            style={{ filter: filterStyle }}
          />
        )}
      </div>
    );
  }

  const maxIdx = frames.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, position));
  const idxA = Math.floor(clamped);
  const idxB = Math.min(maxIdx, idxA + 1);
  const frac = clamped - idxA;

  // Normalized 0 (superior/top) .. 1 (inferior/bottom) for the scout localizer laser line
  const norm = clamped / maxIdx;
  // Note: MRI brain frames run Inferior (pons=0) -> Superior (high=1), so invert scout Y
  // CT abdomen frames run Superior (dome=0) -> Inferior (bowel=1), so keep scout Y top-to-bottom
  const scoutY = modality === 'MRI' ? 76 - norm * 52 : 24 + norm * 52;

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Base real slice layer */}
      <img
        src={frames[idxA].url}
        alt={`${fallbackAlt} — ${frames[idxA].label}`}
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain select-none"
        style={{ filter: filterStyle }}
      />

      {/* Smoothly cross-dissolved adjacent real slice layer */}
      {idxB !== idxA && frac > 0.004 && (
        <img
          src={frames[idxB].url}
          alt={`${fallbackAlt} — ${frames[idxB].label}`}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
          style={{
            filter: filterStyle,
            opacity: frac,
          }}
        />
      )}

      {/* Subtle PACS live scanner shimmer line while actively looping (stops on Freeze) */}
      {playing && !isFrozen && (
        <div
          className="pointer-events-none absolute inset-x-0 h-px bg-cyan-300/20"
          style={{ top: `${(clamped * 100) % 100}%` }}
        />
      )}

      {/* Mini PACS Sagittal Scout Localizer showing exact axial cut plane */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-11 h-14 rounded bg-black/70 border border-slate-700/80 p-1">
        <svg viewBox="0 0 40 52" className="w-full h-full">
          {modality === 'MRI' ? (
            <>
              {/* Minimal lateral skull & brain profile */}
              <path
                d="M11 32 C8 22, 12 8, 23 8 C32 8, 35 19, 32 29 C30 34, 27 36, 26 42 L15 42 C15 37, 13 35, 11 32 Z"
                fill="none"
                stroke="#64748b"
                strokeWidth="1.2"
              />
              {/* Subtle cortex arc */}
              <path
                d="M15 24 C15 15, 22 12, 28 15"
                fill="none"
                stroke="#475569"
                strokeWidth="0.9"
              />
            </>
          ) : (
            <>
              {/* Minimal torso scout silhouette */}
              <path
                d="M12 7 C10 16, 10 34, 12 45 L28 45 C30 34, 30 16, 28 7 Z"
                fill="none"
                stroke="#64748b"
                strokeWidth="1.2"
              />
              {/* Spine line */}
              <line x1="25" y1="8" x2="25" y2="44" stroke="#475569" strokeWidth="1" strokeDasharray="2 1.5" />
            </>
          )}
          {/* Active slice laser plane line */}
          <line
            x1="2"
            y1={scoutY * 0.52}
            x2="38"
            y2={scoutY * 0.52}
            stroke={isFrozen ? '#fbbf24' : '#22d3ee'}
            strokeWidth="1.8"
          />
        </svg>
      </div>
    </div>
  );
};
