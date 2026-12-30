import React, { useState } from 'react';
import type { Study } from '../types';

interface StudyPreviewVisualProps {
  study: Study;
  className?: string;
  filterStyle?: string;
  showSliceShift?: number;
  overrideImageUrl?: string;
  overrideAlt?: string;
}

export const StudyPreviewVisual: React.FC<StudyPreviewVisualProps> = ({
  study,
  className = '',
  filterStyle,
  overrideImageUrl,
  overrideAlt,
}) => {
  const [imgError, setImgError] = useState(false);
  const src = overrideImageUrl || study.imageUrl;

  if (src && !imgError) {
    return (
      <div className={`relative w-full h-full bg-black overflow-hidden ${className}`}>
        <img
          src={src}
          alt={overrideAlt || study.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          draggable={false}
          className="w-full h-full object-contain select-none"
          style={{ filter: filterStyle }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-[#05070B] flex items-center justify-center overflow-hidden ${className}`}
      style={{ filter: filterStyle }}
    >
      {study.svgFallbackKind === 'coronary' && <CoronarySvg />}
      {study.svgFallbackKind === 'echo' && <EchoSvg />}
      {study.svgFallbackKind === 'vet-thorax' && <VetThoraxSvg />}
      {study.svgFallbackKind === 'cbct-molar' && <CbctMolarSvg />}
      {!study.svgFallbackKind && (
        <div className="text-center px-4">
          <div className="text-xs font-mono text-slate-400">{study.modality}</div>
          <div className="text-sm font-medium text-slate-200 mt-1">{study.title}</div>
        </div>
      )}
    </div>
  );
};

const CoronarySvg: React.FC = () => (
  <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Coronary angiography schematic">
    <defs>
      <radialGradient id="fluroBg" cx="50%" cy="48%" r="55%">
        <stop offset="0%" stopColor="#2c3540" />
        <stop offset="70%" stopColor="#141920" />
        <stop offset="100%" stopColor="#05070b" />
      </radialGradient>
      <filter id="angioSoft">
        <feGaussianBlur stdDeviation="0.9" />
      </filter>
    </defs>
    <rect width="400" height="300" fill="url(#fluroBg)" />
    {/* Subtle cardiac shadow */}
    <ellipse cx="215" cy="170" rx="108" ry="88" fill="#1d242e" opacity="0.65" />
    {/* Ribs shadow */}
    <path d="M40 70 Q200 105 365 65 M35 125 Q200 165 370 120 M40 185 Q200 225 365 180" stroke="#394452" strokeWidth="14" fill="none" opacity="0.18" />
    {/* Guide catheter */}
    <path d="M185 15 Q175 45 162 66 Q152 78 164 82" stroke="#0b0d10" strokeWidth="5.5" fill="none" strokeLinecap="round" />
    {/* LMCA */}
    <path d="M164 82 Q185 88 202 100" stroke="#06080b" strokeWidth="8.5" fill="none" strokeLinecap="round" filter="url(#angioSoft)" />
    {/* LAD */}
    <path d="M202 100 Q222 135 232 180 Q242 220 264 256" stroke="#07090d" strokeWidth="6" fill="none" strokeLinecap="round" />
    {/* Diagonals */}
    <path d="M214 122 Q245 142 276 156" stroke="#090c11" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path d="M225 155 Q256 175 282 198" stroke="#090c11" strokeWidth="3" fill="none" strokeLinecap="round" />
    {/* Septal perforators */}
    <path d="M218 134 L198 148 M224 156 L206 172 M230 178 L214 195" stroke="#0b0e14" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    {/* LCx */}
    <path d="M202 100 Q168 118 146 156 Q126 192 128 232" stroke="#07090d" strokeWidth="5.2" fill="none" strokeLinecap="round" />
    {/* Obtuse marginals */}
    <path d="M162 130 Q140 148 110 162" stroke="#090c11" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M144 168 Q122 192 104 218" stroke="#090c11" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </svg>
);

const EchoSvg: React.FC = () => (
  <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Echocardiogram parasternal long axis">
    <defs>
      <radialGradient id="echoCone" cx="50%" cy="6%" r="92%">
        <stop offset="0%" stopColor="#424a54" />
        <stop offset="45%" stopColor="#1e242c" />
        <stop offset="100%" stopColor="#090b0f" />
      </radialGradient>
      <clipPath id="fanClip">
        <path d="M200 18 L52 276 Q200 302 348 276 Z" />
      </clipPath>
    </defs>
    <rect width="400" height="300" fill="#030508" />
    <g clipPath="url(#fanClip)">
      <rect width="400" height="300" fill="url(#echoCone)" />
      {/* Speckle texture lines */}
      <g opacity="0.16" stroke="#cbd5e1" strokeWidth="1">
        <path d="M70 180 Q200 202 330 180" fill="none" />
        <path d="M88 125 Q200 148 312 125" fill="none" />
        <path d="M120 82 Q200 96 280 82" fill="none" />
      </g>
      {/* RV anterior cavity */}
      <path d="M120 96 Q178 72 238 92 L222 122 Q165 110 112 132 Z" fill="#07090d" stroke="#7c8798" strokeWidth="4" />
      {/* Interventricular septum */}
      <path d="M108 134 Q172 114 232 132" stroke="#9aa5b5" strokeWidth="11" fill="none" strokeLinecap="round" />
      {/* LV cavity */}
      <path d="M100 165 Q165 135 232 146 L216 205 Q150 220 96 196 Z" fill="#05070a" stroke="#687385" strokeWidth="3" />
      {/* Aortic root */}
      <path d="M236 122 L292 108 M234 156 L296 144" stroke="#b6c0ce" strokeWidth="6" strokeLinecap="round" />
      {/* Mitral valve leaflets */}
      <path d="M228 156 L210 176 M224 198 L206 184" stroke="#d1d8e0" strokeWidth="3.5" strokeLinecap="round" />
      {/* Left atrium */}
      <ellipse cx="268" cy="182" rx="44" ry="30" fill="#05070a" stroke="#7b8696" strokeWidth="5" />
      {/* Posterior pericardium */}
      <path d="M72 222 Q200 248 336 220" stroke="#c8d0db" strokeWidth="6" fill="none" opacity="0.85" />
      {/* Descending thoracic aorta */}
      <circle cx="242" cy="242" r="15" fill="#05070a" stroke="#99a3b3" strokeWidth="4" />
    </g>
    <path d="M200 18 L52 276 Q200 302 348 276 Z" fill="none" stroke="#334155" strokeWidth="1.2" />
  </svg>
);

const VetThoraxSvg: React.FC = () => (
  <svg viewBox="0 0 480 270" className="w-full h-full" aria-label="Canine lateral thoracic radiograph">
    <rect width="480" height="270" fill="#070a0f" />
    {/* Soft thoracic envelope */}
    <path d="M40 60 Q210 38 420 58 L410 215 Q220 232 52 206 Z" fill="#18202a" />
    {/* Aerated lung field */}
    <path d="M90 78 Q220 62 340 82 Q335 162 290 198 Q185 212 96 185 Z" fill="#0b0f16" stroke="#3e4b5c" strokeWidth="2" />
    {/* Thoracic spine */}
    <g fill="#7c8798" opacity="0.8">
      {[85, 118, 151, 184, 217, 250, 283, 316, 349, 382].map((x) => (
        <rect key={x} x={x} y={48} width="26" height="14" rx="2" />
      ))}
    </g>
    {/* Ribs */}
    {[110, 145, 180, 215, 250, 285, 320].map((x, idx) => (
      <path
        key={x}
        d={`M${x} 62 Q${x - 16} 135 ${x - 24 + idx * 2} 202`}
        stroke="#8d99a9"
        strokeWidth="6"
        fill="none"
        opacity="0.28"
      />
    ))}
    {/* Trachea */}
    <path d="M55 96 Q135 96 205 110" stroke="#06080b" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M55 91 Q135 91 205 105 M55 101 Q135 101 205 115" stroke="#9aa5b5" strokeWidth="1.5" fill="none" opacity="0.7" />
    {/* Cardiac silhouette */}
    <ellipse cx="204" cy="164" rx="44" ry="52" transform="rotate(-18 204 164)" fill="#5c6778" opacity="0.82" />
    {/* Diaphragmatic crura */}
    <path d="M318 76 Q296 146 312 212" stroke="#aab4c2" strokeWidth="5" fill="none" />
    <path d="M332 76 Q312 146 326 212" stroke="#98a3b2" strokeWidth="4" fill="none" opacity="0.7" />
    {/* Caudal vena cava */}
    <path d="M228 158 L322 146" stroke="#7f8b9c" strokeWidth="12" opacity="0.72" />
    {/* Sternum */}
    <path d="M88 202 L305 216" stroke="#9aa5b5" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
  </svg>
);

const CbctMolarSvg: React.FC = () => (
  <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Dental CBCT mandibular molar cross-section">
    <rect width="400" height="300" fill="#06080c" />
    {/* Mandibular body cortical outline */}
    <path
      d="M118 118 Q106 188 124 238 Q160 278 216 266 Q268 250 278 188 Q286 132 262 110"
      fill="#2b3340"
      stroke="#c7d0dc"
      strokeWidth="9"
      strokeLinejoin="round"
    />
    {/* Trabecular interior texture */}
    <path
      d="M132 132 Q122 186 136 226 Q164 260 210 250 Q256 236 264 186 Q270 142 252 124"
      fill="#1b212a"
    />
    {/* Molar crown */}
    <path d="M138 64 Q165 44 198 56 Q230 44 252 68 L244 114 L144 114 Z" fill="#dce3ec" />
    {/* Pulp chamber */}
    <path d="M174 88 Q195 76 218 88 L214 118 L178 118 Z" fill="#1b212a" />
    {/* Root */}
    <path d="M158 114 L172 192 Q188 202 204 190 L228 114 Z" fill="#b4becb" />
    <path d="M188 116 L186 186" stroke="#1b212a" strokeWidth="4" />
    {/* Inferior alveolar nerve canal */}
    <circle cx="192" cy="222" r="14" fill="#090c11" stroke="#d5dde8" strokeWidth="3.5" />
    {/* Safety margin guide line */}
    <line x1="168" y1="204" x2="216" y2="204" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
  </svg>
);
