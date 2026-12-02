import React, { useEffect, useMemo, useRef } from 'react';

interface FairyDustCanvasProps {
  className?: string;
  colors?: string[];
  density?: number;
  mode?: 'ambient' | 'hover';
  active?: boolean;
  intense?: boolean;
  layer?: 'page' | 'modal';
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  smoke: boolean;
  star: boolean;
  c: string;
  tw: number;
}

const DEFAULT_COLORS = [
  '180,125,235',
  '200,155,245',
  '225,175,240',
  '255,255,255',
  '240,190,235',
];

export const LAVENDER_FAIRY_COLORS = [
  '195,145,236',
  '168,104,242',
  '216,178,255',
  '240,214,255',
  '255,255,255',
  '232,165,245',
];

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number
) {
  const innerR = outerR * 0.32;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function FairyDustCanvas({
  className = '',
  colors = DEFAULT_COLORS,
  density = 45,
  mode = 'ambient',
  active = false,
  intense = false,
  layer = 'page',
}: FairyDustCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    // Keep full-bleed canvases at 1x DPR for butter-smooth 60fps scrolling
    const dpr = 1;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    let particles: DustParticle[] = [];
    let visible = mode === 'hover' ? activeRef.current : true;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      width = cv.clientWidth;
      height = cv.clientHeight;
      cv.width = Math.max(1, Math.floor(width * dpr));
      cv.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const spawn = () => {
      if (width <= 0 || height <= 0) return;
      const roll = Math.random();
      const smoke = roll < (intense ? 0.16 : 0.28);
      const star = !smoke && roll > (intense ? 0.62 : 0.84);
      particles.push({
        x: rnd(0.04, 0.96) * width,
        y:
          mode === 'hover'
            ? rnd(0.35, 0.98) * height
            : rnd(0.08, 0.96) * height,
        vx: rnd(intense ? -0.38 : -0.22, intense ? 0.38 : 0.28),
        vy:
          mode === 'hover'
            ? rnd(intense ? -1.25 : -0.82, -0.3)
            : rnd(intense ? -0.78 : -0.5, -0.16),
        r: smoke
          ? rnd(12, intense ? 24 : 20)
          : star
            ? rnd(2.8, intense ? 5.6 : 4.2)
            : rnd(1.3, intense ? 3.4 : 2.6),
        life: 0,
        max: smoke ? rnd(80, 125) : rnd(55, 105),
        smoke,
        star,
        c: colors[Math.floor(Math.random() * colors.length)],
        tw: rnd(0, 6),
      });
    };

    const tick = () => {
      // Pause page-level canvases behind an open modal to keep modal scrolling 100% lag-free
      if (layer === 'page' && document.body.dataset.modalOpen === 'true') {
        rafId = requestAnimationFrame(tick);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const shouldSpawn = mode === 'hover' ? activeRef.current : visible;
      if (!document.hidden && shouldSpawn && particles.length < density) {
        const batch = intense ? (mode === 'hover' ? 5 : 2) : mode === 'hover' ? 3 : 1;
        for (let k = 0; k < batch; k++) {
          if (intense || mode === 'hover' || Math.random() < 0.72) spawn();
        }
      }

      particles = particles.filter((p) => {
        p.life += 1;
        p.x += p.vx + Math.sin((p.life + p.tw * 20) / 15) * (intense ? 0.36 : 0.24);
        p.y += p.vy;
        if (p.smoke) p.r += 0.12;
        const progress = p.life / p.max;
        if (progress >= 1) return false;
        const alpha = Math.sin(Math.PI * progress);

        if (p.smoke) {
          // Fast soft halo without shadowBlur
          ctx.fillStyle = `rgba(${p.c},${(intense ? 0.15 : 0.11) * alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.star) {
          const flicker = 0.55 + 0.45 * Math.sin(p.life / 3 + p.tw);
          ctx.fillStyle = `rgba(${p.c},${0.24 * alpha * flicker})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${p.c},${0.95 * alpha * flicker})`;
          drawFourPointStar(ctx, p.x, p.y, p.r);
        } else {
          const flicker = 0.55 + 0.45 * Math.sin(p.life / 4 + p.tw);
          ctx.fillStyle = `rgba(${p.c},${0.24 * alpha * flicker})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${p.c},${0.92 * alpha * flicker})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        return true;
      });

      if (shouldSpawn || particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    let io: IntersectionObserver | null = null;
    if (mode === 'ambient') {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible) startLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(cv);
      if (intense) {
        for (let i = 0; i < Math.min(18, density); i++) spawn();
        startLoop();
      }
    } else if (activeRef.current) {
      startLoop();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      if (io) io.disconnect();
    };
  }, [colors, density, mode, active, intense, layer]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}

/* ============================================================================
   GPU-LIGHTWEIGHT INTENSE LAVENDER FAIRY-DUST CLICK BURST OVERLAY
   (Zero shadowBlur — crisp 2-pass luminous glow at smooth 60fps)
   ============================================================================ */

interface LavenderBurstPayload {
  x: number;
  y: number;
  intensity: 'normal' | 'intense';
}

type BurstListener = (payload: LavenderBurstPayload) => void;
const burstListeners = new Set<BurstListener>();

export function emitLavenderBurst(
  x: number,
  y: number,
  intensity: 'normal' | 'intense' = 'intense'
) {
  burstListeners.forEach((fn) => fn({ x, y, intensity }));
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  kind: 'orb' | 'star' | 'mist';
  color: string;
  phase: number;
}

export function LavenderFairyBurstOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    let particles: BurstParticle[] = [];
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      cv.width = Math.max(1, width);
      cv.height = Math.max(1, height);
    };

    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      particles = particles.filter((p) => {
        p.life += 1;
        const progress = p.life / p.max;
        if (progress >= 1) return false;

        p.vx *= 0.962;
        p.vy = p.vy * 0.958 - 0.03;
        p.x += p.vx + Math.sin(p.life / 8 + p.phase) * 0.4;
        p.y += p.vy;
        if (p.kind === 'mist') p.r += 0.36;

        const fade =
          progress < 0.14
            ? progress / 0.14
            : Math.pow(1 - (progress - 0.14) / 0.86, 1.35);

        if (p.kind === 'mist') {
          ctx.fillStyle = `rgba(${p.color},${0.16 * fade})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'star') {
          const twinkle = 0.55 + 0.45 * Math.sin(p.life * 0.45 + p.phase);
          const starR = p.r * (0.85 + 0.28 * twinkle);
          ctx.fillStyle = `rgba(195,145,236,${0.26 * fade * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, starR * 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${p.color},${0.98 * fade * twinkle})`;
          drawFourPointStar(ctx, p.x, p.y, starR);
        } else {
          const twinkle = 0.6 + 0.4 * Math.sin(p.life * 0.35 + p.phase);
          ctx.fillStyle = `rgba(${p.color},${0.25 * fade * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${p.color},${0.95 * fade * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        return true;
      });

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onBurst: BurstListener = ({ x, y, intensity }) => {
      // Cap total concurrent particles so rapid clicks never stutter
      if (particles.length > 140) {
        particles = particles.slice(-80);
      }

      const count = intensity === 'intense' ? 58 : 34;
      const mistCount = intensity === 'intense' ? 8 : 4;

      for (let i = 0; i < mistCount; i++) {
        const angle = rnd(0, Math.PI * 2);
        const speed = rnd(0.8, 3.2);
        particles.push({
          x: x + rnd(-16, 16),
          y: y + rnd(-16, 16),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.45,
          r: rnd(12, 24),
          life: 0,
          max: rnd(42, 72),
          kind: 'mist',
          color:
            LAVENDER_FAIRY_COLORS[
              Math.floor(Math.random() * LAVENDER_FAIRY_COLORS.length)
            ],
          phase: rnd(0, 6.28),
        });
      }

      for (let i = 0; i < count; i++) {
        const angle = rnd(0, Math.PI * 2);
        const speed =
          intensity === 'intense' ? rnd(1.4, 8.2) : rnd(1.0, 5.2);
        const isStar = Math.random() < 0.38;
        particles.push({
          x: x + rnd(-10, 10),
          y: y + rnd(-10, 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rnd(0.4, 2.0),
          r: isStar ? rnd(3.2, 7.2) : rnd(1.6, 3.8),
          life: 0,
          max: rnd(40, 82),
          kind: isStar ? 'star' : 'orb',
          color:
            LAVENDER_FAIRY_COLORS[
              Math.floor(Math.random() * LAVENDER_FAIRY_COLORS.length)
            ],
          phase: rnd(0, 6.28),
        });
      }

      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    burstListeners.add(onBurst);

    return () => {
      burstListeners.delete(onBurst);
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
      aria-hidden="true"
    />
  );
}

/* ============================================================================
   BALANCED SINGLE-LOOP PERIMETER BUTTERFLY SWARM FOR OPENED STORY MODAL
   (Sits BEHIND the reading card at z-[51] so butterflies NEVER cover story text!)
   ============================================================================ */

interface ModalButterflySwarmProps {
  intensity?: 'intense' | 'gentle';
}

interface ActiveButterfly {
  el: HTMLDivElement;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  amp: number;
  fq: number;
  phase: number;
  dur: number;
  t0: number;
}

export function ModalButterflySwarm({
  intensity = 'intense',
}: ModalButterflySwarmProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = containerRef.current;
    if (!layer) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const palettes: [string, string, string][] = [
      ['#b565f7', '#f7d9ff', '#3b1266'],
      ['#9333ea', '#e9c5ff', '#2e1065'],
      ['#ec4899', '#ffd6ec', '#6b1042'],
      ['#c084fc', '#ffffff', '#4c1d95'],
      ['#38bdf8', '#e0d4ff', '#1e3a8a'],
      ['#d946ef', '#fae8ff', '#581c87'],
    ];

    const makeSmallButterflySvg = (
      id: string,
      a: string,
      b: string,
      body: string
    ) =>
      `<svg viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g class="wl"><path d="M50 50C35 16 10 10 5 28C0 43 19 52 50 53Z" fill="url(#${id})" stroke="#fff" stroke-width="2"/><path d="M50 54C27 57 15 73 24 84C33 92 46 78 50 57Z" fill="url(#${id})" stroke="#fff" stroke-width="1.8" opacity=".95"/><circle cx="23" cy="30" r="3.6" fill="#fff" opacity=".92"/></g><g class="wr"><path d="M50 50C65 16 90 10 95 28C100 43 81 52 50 53Z" fill="url(#${id})" stroke="#fff" stroke-width="2"/><path d="M50 54C73 57 85 73 76 84C67 92 54 78 50 57Z" fill="url(#${id})" stroke="#fff" stroke-width="1.8" opacity=".95"/><circle cx="77" cy="30" r="3.6" fill="#fff" opacity=".92"/></g><path d="M50 33 Q51 52 50 76" stroke="${body}" stroke-width="3.6" stroke-linecap="round" fill="none"/></svg>`;

    const maxCount = intensity === 'intense' ? 12 : 7;
    const initialCount = intensity === 'intense' ? 8 : 5;
    const spawnIntervalMs = intensity === 'intense' ? 760 : 1050;

    let active = true;
    let rafId = 0;
    const butterflies: ActiveButterfly[] = [];
    const timers: number[] = [];

    const spawn = (now: number, initialSpread = false) => {
      if (!active || document.hidden || butterflies.length >= maxCount) return;

      const el = document.createElement('div');
      el.className = 'bf-wrap bf-modal';
      const sz = rnd(17, 26);
      const [c1, c2, body] =
        palettes[Math.floor(Math.random() * palettes.length)];
      const id = `mbf${Math.random().toString(36).slice(2, 8)}`;
      el.style.setProperty('--s', `${sz.toFixed(0)}px`);
      el.style.setProperty('--fl', `${rnd(0.15, 0.25).toFixed(2)}s`);
      el.innerHTML = makeSmallButterflySvg(id, c1, c2, body);
      layer.appendChild(el);

      const W = layer.clientWidth || window.innerWidth;
      const H = layer.clientHeight || window.innerHeight;
      const dur = rnd(5800, 9600);

      // Keep butterflies gracefully framing the left & right margins around the reading modal
      const leftSide = Math.random() < 0.5;
      const startX = leftSide ? W * rnd(0.02, 0.21) : W * rnd(0.79, 0.96);
      const endX = leftSide ? W * rnd(0.03, 0.23) : W * rnd(0.77, 0.95);
      const startY = initialSpread ? H * rnd(0.12, 0.88) : H + 24;
      const endY = -36;

      butterflies.push({
        el,
        startX,
        startY,
        endX,
        endY,
        amp: rnd(14, 34),
        fq: rnd(1.4, 2.8),
        phase: rnd(0, Math.PI * 2),
        dur,
        t0: now,
      });
    };

    // Single shared requestAnimationFrame loop for all butterflies (zero scroll lag)
    const tick = (now: number) => {
      if (!active) return;

      for (let i = butterflies.length - 1; i >= 0; i--) {
        const b = butterflies[i];
        const k = (now - b.t0) / b.dur;
        if (k >= 1 || !b.el.isConnected) {
          b.el.remove();
          butterflies.splice(i, 1);
          continue;
        }
        const ease = k < 0.1 ? k / 0.1 : 1;
        const fadeOut = k > 0.84 ? (1 - k) / 0.16 : 1;
        const x =
          b.startX +
          (b.endX - b.startX) * k +
          Math.sin(k * Math.PI * 2 * b.fq + b.phase) * b.amp;
        const y =
          b.startY +
          (b.endY - b.startY) * k +
          Math.cos(k * Math.PI * 2 * b.fq + b.phase) * 12;
        const rot = Math.sin(k * Math.PI * 3 * b.fq + b.phase) * 20;
        b.el.style.opacity = `${Math.min(0.95, ease * fadeOut).toFixed(2)}`;
        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startTime = performance.now();
    for (let k = 0; k < initialCount; k++) {
      timers.push(
        window.setTimeout(() => spawn(performance.now(), true), k * 60)
      );
    }
    const interval = window.setInterval(
      () => spawn(performance.now(), false),
      spawnIntervalMs
    );
    rafId = requestAnimationFrame(tick);
    void startTime;

    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      timers.forEach((t) => clearTimeout(t));
      clearInterval(interval);
      layer.innerHTML = '';
    };
  }, [intensity]);

  return (
    <div
      ref={containerRef}
      style={{ contain: 'layout style' }}
      className="pointer-events-none fixed inset-0 z-[51] overflow-hidden"
      aria-hidden="true"
    />
  );
}

/* ============================================================================
   SERVICES RIBBON BUTTERFLIES
   ============================================================================ */

export function ButterflyRibbonLayer() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const layer = containerRef.current;
    if (!layer) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const palettes: [string, string][] = [
      ['#18d6c8', '#bffff7'],
      ['#2ee8d6', '#ffffff'],
      ['#ffffff', '#8ff3ea'],
      ['#11c4c9', '#e8fffd'],
    ];

    const makeSvg = (id: string, a: string, b: string) =>
      `<svg viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g class="wl"><path d="M50 50C38 22 14 14 8 28C3 40 20 50 50 52Z" fill="url(#${id})" stroke="#fff" stroke-width="1.5"/><path d="M50 53C30 56 18 70 26 80C33 88 46 76 50 56Z" fill="url(#${id})" stroke="#fff" stroke-width="1.5" opacity=".92"/><circle cx="22" cy="30" r="3.2" fill="#fff" opacity=".9"/><circle cx="31" cy="68" r="2.4" fill="#fff" opacity=".85"/></g><g class="wr"><path d="M50 50C62 22 86 14 92 28C97 40 80 50 50 52Z" fill="url(#${id})" stroke="#fff" stroke-width="1.5"/><path d="M50 53C70 56 82 70 74 80C67 88 54 76 50 56Z" fill="url(#${id})" stroke="#fff" stroke-width="1.5" opacity=".92"/><circle cx="78" cy="30" r="3.2" fill="#fff" opacity=".9"/><circle cx="69" cy="68" r="2.4" fill="#fff" opacity=".85"/></g><path d="M50 34 Q51 52 50 74" stroke="#0e5f63" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M50 35 Q45 24 40 21 M50 35 Q55 24 60 21" stroke="#0e5f63" stroke-width="1.2" fill="none"/></svg>`;

    let active = true;
    const timers: number[] = [];

    const spawn = () => {
      if (
        !active ||
        document.hidden ||
        document.body.dataset.modalOpen === 'true' ||
        layer.childElementCount >= 12
      ) {
        return;
      }
      const el = document.createElement('div');
      el.className = 'bf-wrap';
      const sz = rnd(18, 28);
      const [c1, c2] = palettes[Math.floor(Math.random() * palettes.length)];
      const id = `bf${Math.random().toString(36).slice(2, 7)}`;
      el.style.setProperty('--s', `${sz}px`);
      el.style.setProperty('--fl', `${rnd(0.14, 0.24).toFixed(2)}s`);
      el.innerHTML = makeSvg(id, c1, c2);
      layer.appendChild(el);

      const W = layer.clientWidth || 1200;
      const H = layer.clientHeight || 260;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const dur = rnd(6500, 10500);
      const y0 = rnd(0.16, 0.78) * H;
      const amp = rnd(10, 30);
      const fq = rnd(1.5, 2.8);
      const t0 = performance.now();

      const step = (now: number) => {
        const k = (now - t0) / dur;
        if (!active || k >= 1 || !el.isConnected) {
          el.remove();
          return;
        }
        if (document.body.dataset.modalOpen !== 'true') {
          const x = dir > 0 ? -50 + k * (W + 100) : W + 50 - k * (W + 100);
          const y =
            y0 + Math.sin(k * Math.PI * 2 * fq) * amp + Math.sin(k * Math.PI * 9) * 5;
          const dy = Math.cos(k * Math.PI * 2 * fq) * amp * fq * 0.02;
          const rot = dir * (12 + dy * 25);
          el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    for (let k = 0; k < 7; k++) {
      timers.push(window.setTimeout(spawn, 200 + k * 380));
    }
    const interval = window.setInterval(spawn, 850);

    return () => {
      active = false;
      timers.forEach((t) => clearTimeout(t));
      clearInterval(interval);
      layer.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      aria-hidden="true"
    />
  );
}

interface AnimatedCharsProps {
  text: string;
  baseDelay?: number;
  stepDelay?: number;
  seed?: number;
  bob?: boolean;
}

/**
 * Deterministic character scatter that smoothly assembles into place.
 */
export function AnimatedChars({
  text,
  baseDelay = 0.1,
  stepDelay = 0.032,
  seed = 1,
  bob = false,
}: AnimatedCharsProps) {
  const words = useMemo(() => {
    let idx = 0;
    const pseudo = (n: number) => {
      const s = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
      return s - Math.floor(s);
    };
    return text.split(/(\s+)/).map((part, wi) => {
      if (/^\s+$/.test(part)) return { space: true as const, key: `s-${wi}`, value: part };
      const chars = [...part].map((ch) => {
        const i = idx++;
        const x = ((pseudo(i * 3 + 1) * 2 - 1) * 78).toFixed(0);
        const y = ((pseudo(i * 3 + 2) * 2 - 1) * 56).toFixed(0);
        const r = ((pseudo(i * 3 + 3) * 2 - 1) * 48).toFixed(0);
        const dl = (baseDelay + i * stepDelay).toFixed(2);
        const b = ((i * 0.12) % 1.8).toFixed(2);
        return { ch, x, y, r, dl, b, key: `c-${i}` };
      });
      return { space: false as const, key: `w-${wi}`, chars };
    });
  }, [text, baseDelay, stepDelay, seed]);

  return (
    <>
      {words.map((item) =>
        item.space ? (
          <React.Fragment key={item.key}>{item.value}</React.Fragment>
        ) : (
          <span key={item.key} className="inline-block whitespace-nowrap">
            {item.chars.map((c) => (
              <span
                key={c.key}
                className="anim-char"
                aria-hidden="true"
                style={
                  {
                    '--x': `${c.x}px`,
                    '--y': `${c.y}px`,
                    '--r': `${c.r}deg`,
                    '--dl': `${c.dl}s`,
                    ...(bob ? { '--b': `${c.b}s` } : {}),
                  } as React.CSSProperties
                }
              >
                {c.ch}
              </span>
            ))}
          </span>
        )
      )}
    </>
  );
}
