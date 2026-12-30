import React, { useEffect, useRef } from 'react';

export type UsWindowKind = 'plax' | 'a4c' | 'ruq' | 'luq' | 'carotid' | 'ob' | 'kidney';

interface DopplerBox {
  left: number; // % 0-100
  top: number;
  width: number;
  height: number;
  angle: number; // deg
}

interface LiveUltrasoundCanvasProps {
  imageUrl: string;
  alt: string;
  windowId: UsWindowKind;
  brightness: number; // CSS % e.g. 100
  contrast: number; // CSS % e.g. 110
  tgcNear: number; // 20-100
  tgcMid: number; // 20-100
  tgcFar: number; // 20-100
  isFrozen: boolean;
  showDoppler: boolean;
  dopplerBox: DopplerBox;
  heartRate: number; // bpm (45-130)
  respRate: number; // breaths/min (8-28)
}

interface MotionZone {
  cx: number; // 0..1
  cy: number;
  rx: number;
  ry: number;
  /** Positive = expands outward during systole, negative = contracts inward */
  ampX: number;
  ampY: number;
  phase: 'ventricle' | 'atrium' | 'artery' | 'vein';
}

const CARDIAC_ZONES: Partial<Record<UsWindowKind, MotionZone[]>> = {
  plax: [
    // LV contracts strongly inward during systole
    { cx: 0.55, cy: 0.65, rx: 0.22, ry: 0.17, ampX: -0.055, ampY: -0.068, phase: 'ventricle' },
    // RVOT contracts gently
    { cx: 0.48, cy: 0.25, rx: 0.17, ry: 0.11, ampX: -0.025, ampY: -0.032, phase: 'ventricle' },
    // LA expands subtly while ventricles contract
    { cx: 0.66, cy: 0.36, rx: 0.12, ry: 0.10, ampX: 0.032, ampY: 0.034, phase: 'atrium' },
    // Aortic root slight systolic expansion
    { cx: 0.39, cy: 0.53, rx: 0.09, ry: 0.08, ampX: 0.018, ampY: 0.018, phase: 'artery' },
  ],
  a4c: [
    // LV apical & free-wall squeeze
    { cx: 0.62, cy: 0.37, rx: 0.16, ry: 0.22, ampX: -0.058, ampY: -0.042, phase: 'ventricle' },
    // RV free-wall squeeze
    { cx: 0.39, cy: 0.38, rx: 0.14, ry: 0.19, ampX: -0.046, ampY: -0.034, phase: 'ventricle' },
    // LA reciprocal filling
    { cx: 0.62, cy: 0.70, rx: 0.14, ry: 0.12, ampX: 0.035, ampY: 0.030, phase: 'atrium' },
    // RA reciprocal filling
    { cx: 0.38, cy: 0.69, rx: 0.13, ry: 0.12, ampX: 0.030, ampY: 0.026, phase: 'atrium' },
  ],
  carotid: [
    // Common carotid artery rhythmic systolic expansion
    { cx: 0.44, cy: 0.52, rx: 0.12, ry: 0.17, ampX: 0.055, ampY: 0.062, phase: 'artery' },
    // Internal jugular vein slow gentle respiratory undulation
    { cx: 0.65, cy: 0.47, rx: 0.13, ry: 0.17, ampX: -0.042, ampY: -0.038, phase: 'vein' },
  ],
  ob: [
    // Subtle rhythmic fetal thorax / cardiac pulsation
    { cx: 0.53, cy: 0.52, rx: 0.18, ry: 0.16, ampX: 0.022, ampY: 0.026, phase: 'ventricle' },
    // Gentle amniotic fluid & fetal trunk drift
    { cx: 0.45, cy: 0.42, rx: 0.25, ry: 0.18, ampX: 0.015, ampY: -0.018, phase: 'vein' },
  ],
};

/** Smooth physiological ventricular contraction waveform (0 = diastole, 1 = peak systole) */
function systolicCurve(phase01: number): number {
  // Fast systolic squeeze (0.12..0.38), slower relaxation (0.38..0.68), brief rest/atrial fill
  if (phase01 < 0.08) return 0.08 * Math.sin((phase01 / 0.08) * Math.PI); // subtle atrial kick
  if (phase01 < 0.32) {
    const t = (phase01 - 0.08) / 0.24;
    return Math.sin(t * (Math.PI / 2)) ** 1.4;
  }
  if (phase01 < 0.62) {
    const t = (phase01 - 0.32) / 0.30;
    return Math.cos(t * (Math.PI / 2)) ** 1.6;
  }
  return 0;
}

/** Arterial pulse waveform with dicrotic notch */
function arterialPulseCurve(phase01: number): number {
  if (phase01 < 0.10) return 0;
  if (phase01 < 0.24) {
    const t = (phase01 - 0.10) / 0.14;
    return Math.sin(t * (Math.PI / 2));
  }
  if (phase01 < 0.42) {
    const t = (phase01 - 0.24) / 0.18;
    return 1 - 0.52 * t;
  }
  if (phase01 < 0.52) {
    const t = (phase01 - 0.42) / 0.10;
    return 0.48 + 0.12 * Math.sin(t * Math.PI); // dicrotic wave
  }
  if (phase01 < 0.85) {
    const t = (phase01 - 0.52) / 0.33;
    return 0.48 * Math.pow(1 - t, 1.5);
  }
  return 0;
}

/** Classic Lead-II ECG P-QRS-T voltage sample (-0.35 .. 1.0) */
function ecgSample(phase01: number): number {
  // P wave
  if (phase01 > 0.04 && phase01 < 0.16) {
    return 0.16 * Math.sin(((phase01 - 0.04) / 0.12) * Math.PI);
  }
  // Q dip
  if (phase01 >= 0.19 && phase01 < 0.215) {
    return -0.18 * Math.sin(((phase01 - 0.19) / 0.025) * Math.PI);
  }
  // R sharp peak
  if (phase01 >= 0.215 && phase01 < 0.25) {
    return Math.sin(((phase01 - 0.215) / 0.035) * Math.PI);
  }
  // S dip
  if (phase01 >= 0.25 && phase01 < 0.285) {
    return -0.28 * Math.sin(((phase01 - 0.25) / 0.035) * Math.PI);
  }
  // T wave
  if (phase01 > 0.40 && phase01 < 0.58) {
    return 0.28 * Math.sin(((phase01 - 0.40) / 0.18) * Math.PI);
  }
  return 0;
}

const GRID_COLS = 24;
const GRID_ROWS = 18;
const CANVAS_W = 640;
const CANVAS_H = 480;

export const LiveUltrasoundCanvas: React.FC<LiveUltrasoundCanvasProps> = ({
  imageUrl,
  alt,
  windowId,
  brightness,
  contrast,
  tgcNear,
  tgcMid,
  tgcFar,
  isFrozen,
  showDoppler,
  dopplerBox,
  heartRate,
  respRate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const speckleRef = useRef<HTMLCanvasElement | null>(null);

  // Store dynamic props in refs so the 60fps loop never restarts unnecessarily
  const stateRef = useRef({
    windowId,
    brightness,
    contrast,
    tgcNear,
    tgcMid,
    tgcFar,
    isFrozen,
    showDoppler,
    dopplerBox,
    heartRate,
    respRate,
  });

  useEffect(() => {
    stateRef.current = {
      windowId,
      brightness,
      contrast,
      tgcNear,
      tgcMid,
      tgcFar,
      isFrozen,
      showDoppler,
      dopplerBox,
      heartRate,
      respRate,
    };
  }, [
    windowId,
    brightness,
    contrast,
    tgcNear,
    tgcMid,
    tgcFar,
    isFrozen,
    showDoppler,
    dopplerBox,
    heartRate,
    respRate,
  ]);

  // Create reusable monochrome ultrasound speckle texture once
  useEffect(() => {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 120;
    const g = c.getContext('2d');
    if (g) {
      const id = g.createImageData(c.width, c.height);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        id.data[i] = v;
        id.data[i + 1] = v;
        id.data[i + 2] = v;
        id.data[i + 3] = Math.floor(Math.random() * 55);
      }
      g.putImageData(id, 0, 0);
    }
    speckleRef.current = c;
  }, []);

  // Load current real 2D ultrasound image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.src = imageUrl;
    img.onload = () => {
      imgRef.current = img;
    };
  }, [imageUrl]);

  // Main 60fps real-time ultrasound rendering loop
  useEffect(() => {
    let rafId = 0;
    let simTimeSec = 0;
    let lastNow = performance.now();
    let speckleTick = 0;
    let speckleOx = 0;
    let speckleOy = 0;

    // Pre-seed ECG / Resp trace buffer (220 samples across bottom monitor)
    const TRACE_LEN = 220;
    const traceBuf = new Float32Array(TRACE_LEN);
    let traceCursor = 0;
    let lastSampleSec = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      const s = stateRef.current;
      if (!s.isFrozen) {
        simTimeSec += dt;
        speckleTick += dt;
        if (speckleTick > 0.055) {
          speckleTick = 0;
          speckleOx = Math.random() * 160;
          speckleOy = Math.random() * 120;
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const img = imgRef.current;

      if (canvas && ctx && img && img.naturalWidth > 0) {
        const w = CANVAS_W;
        const h = CANVAS_H;

        ctx.save();
        ctx.filter = 'none';
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        // Compute cardiac & respiratory physiological phases
        const hrHz = s.heartRate / 60;
        const cardPhase = (simTimeSec * hrHz) % 1;
        const vent = systolicCurve(cardPhase);
        const pulse = arterialPulseCurve(cardPhase);
        const respHz = s.respRate / 60;
        const respWave = Math.sin(simTimeSec * respHz * Math.PI * 2); // -1..+1
        const respAbs = 0.5 + 0.5 * respWave;

        // Global subtle respiratory motion for abdominal & OB windows
        const isAbdominal = s.windowId === 'ruq' || s.windowId === 'luq' || s.windowId === 'kidney';
        const isOb = s.windowId === 'ob';
        const isLinear = s.windowId === 'carotid';
        const respShiftX = isAbdominal
          ? respWave * (s.windowId === 'luq' ? -7 : 8)
          : isOb
          ? Math.sin(simTimeSec * 1.1) * 5
          : 0;
        const respShiftY = isAbdominal
          ? respWave * 10
          : isOb
          ? Math.cos(simTimeSec * 0.85) * 4.5 + respWave * 3.5
          : !isLinear
          ? respWave * 2.2
          : 0;

        // Update bottom monitor trace buffer (OB shows fast fetal ECG/cardiac pulsation trace!)
        if (!s.isFrozen && simTimeSec - lastSampleSec > 0.018) {
          lastSampleSec = simTimeSec;
          traceBuf[traceCursor] = isAbdominal ? respWave * 0.65 : ecgSample(cardPhase);
          traceCursor = (traceCursor + 1) % TRACE_LEN;
        }

        const zones = CARDIAC_ZONES[s.windowId] ?? [];

        // Build vertex displacement function (maps normalized u,v -> displaced pixel x,y)
        const displace = (u: number, v: number): [number, number] => {
          let dx = 0;
          let dy = 0;

          if (isAbdominal) {
            // Diaphragm & organ sliding more strongly inside mid-to-deep field (below abdominal wall)
            const depthWeight = Math.max(0, Math.min(1, (v - 0.16) / 0.35));
            const lateralWeight = 1 - Math.abs(u - 0.5) * 0.85;
            dx += respShiftX * depthWeight * lateralWeight;
            dy += respShiftY * depthWeight * lateralWeight;
            // Subtle breathing rib-cage expansion tilt
            dy += respWave * (u - 0.5) * (s.windowId === 'luq' ? -5 : 5) * depthWeight;
          } else if (isOb) {
            // Gentle floating fetal bobbing inside amniotic fluid cavity while maternal abdominal wall stays calm
            const cavityWeight = Math.max(0, Math.min(1, (v - 0.24) / 0.25)) * (1 - Math.abs(u - 0.5) * 0.7);
            dx += respShiftX * cavityWeight;
            dy += respShiftY * cavityWeight;
          } else {
            // Very subtle whole-heart respiratory drift
            dy += respShiftY * Math.max(0, v - 0.15);
          }

          // Local anatomical chamber / vessel radial contraction or expansion
          for (const z of zones) {
            const du = (u - z.cx) / z.rx;
            const dv = (v - z.cy) / z.ry;
            const r2 = du * du + dv * dv;
            if (r2 < 1.9) {
              // Smooth bell weight that peaks at wall ring and fades outside
              const wgt = Math.exp(-r2 * 1.45);
              let factor = 0;
              if (z.phase === 'ventricle') factor = vent;
              else if (z.phase === 'atrium') factor = vent;
              else if (z.phase === 'artery') factor = pulse;
              else if (z.phase === 'vein') factor = respAbs;
              dx += (u - z.cx) * z.ampX * factor * wgt * w;
              dy += (v - z.cy) * z.ampY * factor * wgt * h;
            }
          }

          return [u * w + dx, v * h + dy];
        };

        // Fit image nicely into canvas preserving aspect ratio
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canAspect = w / h;
        let fitW = w;
        let fitH = h;
        let fitOx = 0;
        let fitOy = 0;
        if (imgAspect > canAspect) {
          fitH = w / imgAspect;
          fitOy = (h - fitH) / 2;
        } else {
          fitW = h * imgAspect;
          fitOx = (w - fitW) / 2;
        }

        // Apply US Gain / Dynamic Range filter
        ctx.filter = `brightness(${s.brightness}%) contrast(${s.contrast}%)`;

        // Draw warped real 2D ultrasound image across 24x18 grid
        const cellW = img.naturalWidth / GRID_COLS;
        const cellH = img.naturalHeight / GRID_ROWS;
        for (let row = 0; row < GRID_ROWS; row++) {
          const v0 = row / GRID_ROWS;
          const v1 = (row + 1) / GRID_ROWS;
          for (let col = 0; col < GRID_COLS; col++) {
            const u0 = col / GRID_COLS;
            const u1 = (col + 1) / GRID_COLS;

            const [x0, y0] = displace(u0, v0);
            const [x1, y1] = displace(u1, v1);

            const drawX = fitOx + (x0 / w) * fitW;
            const drawY = fitOy + (y0 / h) * fitH;
            const drawW = ((x1 - x0) / w) * fitW + 0.8;
            const drawH = ((y1 - y0) / h) * fitH + 0.8;

            ctx.drawImage(
              img,
              col * cellW,
              row * cellH,
              cellW + 0.6,
              cellH + 0.6,
              drawX,
              drawY,
              drawW,
              drawH
            );
          }
        }

        ctx.filter = 'none';

        // Subtle live acoustic speckle grain shimmer (gives real bedside B-mode life)
        const speckle = speckleRef.current;
        if (speckle) {
          ctx.save();
          ctx.globalAlpha = 0.085;
          ctx.globalCompositeOperation = 'screen';
          for (let sy = -120; sy < h + 120; sy += 120) {
            for (let sx = -160; sx < w + 160; sx += 160) {
              ctx.drawImage(speckle, sx + speckleOx - 80, sy + speckleOy - 60);
            }
          }
          ctx.restore();
        }

        // Near / Mid / Far TGC vertical acoustic attenuation overlay
        const nearAlpha = Math.max(0, (s.tgcNear - 50) * 0.0045);
        const farAlpha = Math.max(0, (58 - s.tgcFar) * 0.012);
        const tgcGrad = ctx.createLinearGradient(0, 0, 0, h);
        tgcGrad.addColorStop(0, `rgba(255,255,255,${nearAlpha})`);
        tgcGrad.addColorStop(0.45, 'rgba(0,0,0,0)');
        tgcGrad.addColorStop(1, `rgba(0,0,0,${farAlpha})`);
        ctx.fillStyle = tgcGrad;
        ctx.fillRect(0, 0, w, h);

        // Live subtle sweeping B-mode acquisition beam line
        if (!s.isFrozen) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          if (isLinear) {
            const bx = w * (0.08 + ((simTimeSec * 1.15) % 1) * 0.84);
            const beamGrad = ctx.createLinearGradient(bx - 26, 0, bx + 4, 0);
            beamGrad.addColorStop(0, 'rgba(186,230,253,0)');
            beamGrad.addColorStop(0.85, 'rgba(186,230,253,0.09)');
            beamGrad.addColorStop(1, 'rgba(224,242,254,0.16)');
            ctx.fillStyle = beamGrad;
            ctx.fillRect(bx - 26, h * 0.1, 30, h * 0.78);
          } else {
            // Phased / curvilinear sweeping sector beam from apex
            const apexX = w * 0.5;
            const apexY = h * 0.03;
            const sweepPhase = (simTimeSec * 0.9) % 1;
            const angle = -0.68 + sweepPhase * 1.36; // radians from vertical
            ctx.translate(apexX, apexY);
            ctx.rotate(angle);
            const beamGrad = ctx.createLinearGradient(-16, 0, 4, 0);
            beamGrad.addColorStop(0, 'rgba(186,230,253,0)');
            beamGrad.addColorStop(0.82, 'rgba(186,230,253,0.08)');
            beamGrad.addColorStop(1, 'rgba(224,242,254,0.15)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-20, h * 0.96);
            ctx.lineTo(4, h * 0.96);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // Animated Color Doppler ROI Box (synced to real cardiac/arterial phase!)
        if (s.showDoppler) {
          const b = s.dopplerBox;
          const bx = (b.left / 100) * w;
          const by = (b.top / 100) * h;
          const bw = (b.width / 100) * w;
          const bh = (b.height / 100) * h;
          const flowIntensity = isAbdominal ? 0.45 + 0.35 * respAbs : 0.25 + 0.75 * (isLinear ? pulse : vent);

          ctx.save();
          ctx.translate(bx + bw / 2, by + bh / 2);
          ctx.transform(1, 0, Math.tan((b.angle * Math.PI) / 180), 1, 0, 0);
          ctx.translate(-bw / 2, -bh / 2);

          // Clip strictly inside Doppler box
          ctx.beginPath();
          ctx.rect(0, 0, bw, bh);
          ctx.clip();

          // Pulsatile red-toward / blue-away color flow wash
          const flowShift = ((simTimeSec * (isAbdominal ? 1.4 : 4.2)) % 1) * bh;
          const dg = ctx.createRadialGradient(
            bw * 0.48,
            bh * 0.45 + Math.sin(simTimeSec * 8) * 6,
            6,
            bw * 0.5,
            bh * 0.5,
            Math.max(bw, bh) * 0.72
          );
          if (isLinear) {
            // Carotid arterial jet pulses bright red/yellow on systole
            dg.addColorStop(0, `rgba(251,191,36,${0.78 * flowIntensity})`);
            dg.addColorStop(0.45, `rgba(239,68,68,${0.68 * flowIntensity})`);
            dg.addColorStop(1, `rgba(220,38,38,${0.12 * flowIntensity})`);
          } else {
            // Cardiac / visceral biphasic flow mosaic
            const redPhase = cardPhase > 0.42 || isAbdominal;
            dg.addColorStop(
              0,
              redPhase
                ? `rgba(251,191,36,${0.62 * flowIntensity})`
                : `rgba(34,211,238,${0.72 * flowIntensity})`
            );
            dg.addColorStop(
              0.5,
              redPhase
                ? `rgba(239,68,68,${0.55 * flowIntensity})`
                : `rgba(37,99,235,${0.62 * flowIntensity})`
            );
            dg.addColorStop(1, 'rgba(15,23,42,0.08)');
          }
          ctx.fillStyle = dg;
          ctx.fillRect(0, 0, bw, bh);

          // Moving Doppler velocity streaks
          ctx.strokeStyle = isLinear
            ? `rgba(254,240,138,${0.4 * flowIntensity})`
            : `rgba(186,230,253,${0.32 * flowIntensity})`;
          ctx.lineWidth = 2;
          for (let i = 0; i < 6; i++) {
            const lx = bw * (0.18 + i * 0.12);
            const ly = ((flowShift + i * 23) % (bh + 24)) - 12;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + (i % 2 === 0 ? 3 : -3), ly + 18);
            ctx.stroke();
          }

          ctx.restore();

          // Crisp cyan Doppler box frame
          ctx.save();
          ctx.translate(bx + bw / 2, by + bh / 2);
          ctx.transform(1, 0, Math.tan((b.angle * Math.PI) / 180), 1, 0, 0);
          ctx.strokeStyle = 'rgba(103,232,249,0.88)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
          ctx.restore();
        }

        // Crisp live green ECG Lead-II (or soft cyan Resp wave) running along bottom of monitor
        const traceY = h - 38;
        const traceAmp = isAbdominal ? 11 : 17;
        const traceLeft = 22;
        const traceW = w - 44;

        ctx.save();
        ctx.strokeStyle = isAbdominal ? 'rgba(103,232,249,0.85)' : 'rgba(74,222,128,0.92)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < TRACE_LEN; i++) {
          // Leave clean erasing gap right ahead of live sweep cursor
          const distAhead = (i - traceCursor + TRACE_LEN) % TRACE_LEN;
          if (distAhead < 10 && !s.isFrozen) {
            started = false;
            continue;
          }
          const x = traceLeft + (i / (TRACE_LEN - 1)) * traceW;
          const y = traceY - traceBuf[i] * traceAmp;
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Live sweep dot
        if (!s.isFrozen) {
          const cx = traceLeft + ((traceCursor - 1 + TRACE_LEN) % TRACE_LEN) / (TRACE_LEN - 1) * traceW;
          const cy = traceY - traceBuf[(traceCursor - 1 + TRACE_LEN) % TRACE_LEN] * traceAmp;
          ctx.fillStyle = isAbdominal ? '#a5f3fc' : '#bbf7d0';
          ctx.beginPath();
          ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      aria-label={alt}
      className="w-full h-full object-contain select-none"
    />
  );
};
