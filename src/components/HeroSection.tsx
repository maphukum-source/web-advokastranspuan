import React, { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/advocacyContent';
import type { HelpTopic } from '../utils/advocacy';
import { AnimatedChars, FairyDustCanvas } from './WatercolorEffects';
import {
  LavenderPetalCanvas,
  type LavenderPetalCanvasHandle,
} from './LavenderPetalCanvas';

interface HeroSectionProps {
  lang?: 'id' | 'en';
  onSelectTopic: (topic: HelpTopic) => void;
  onOpenConsult: () => void;
}

const STAR_SVG =
  '<svg viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor"/></svg>';
const HEART_SVG =
  '<svg viewBox="0 0 24 22"><path d="M12 21S1 14.5 1 7.2A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 23 7.2C23 14.5 12 21 12 21z" fill="currentColor"/></svg>';
const FX_COLORS = [
  '#b57be6',
  '#f28cc8',
  '#e04fa6',
  '#ffffff',
  '#9b5fd6',
  '#ff9ed6',
  '#ffd36b',
];

interface LavenderSprig {
  x: number;
  y: number;
  rot: number;
  scale: number;
  stemLen: number;
  tiers: number;
  tone: 'deep' | 'mid' | 'soft';
  dd: string;
  dl: string;
}

const LAVENDER_SPRIGS: LavenderSprig[] = [
  { x: 356, y: 556, rot: -58, scale: 0.86, stemLen: 82, tiers: 7, tone: 'soft', dd: '4.1s', dl: '0.2s' },
  { x: 358, y: 554, rot: -44, scale: 0.96, stemLen: 94, tiers: 8, tone: 'mid', dd: '3.7s', dl: '0.9s' },
  { x: 360, y: 552, rot: -31, scale: 1.04, stemLen: 102, tiers: 9, tone: 'deep', dd: '3.9s', dl: '0.4s' },
  { x: 363, y: 550, rot: -19, scale: 1.08, stemLen: 108, tiers: 9, tone: 'soft', dd: '3.5s', dl: '1.3s' },
  { x: 366, y: 549, rot: -8, scale: 1.12, stemLen: 112, tiers: 10, tone: 'mid', dd: '4.2s', dl: '0.6s' },
  { x: 370, y: 549, rot: 4, scale: 1.14, stemLen: 114, tiers: 10, tone: 'deep', dd: '3.6s', dl: '1.1s' },
  { x: 374, y: 550, rot: 16, scale: 1.07, stemLen: 106, tiers: 9, tone: 'soft', dd: '4.0s', dl: '0.3s' },
  { x: 377, y: 552, rot: 28, scale: 1.02, stemLen: 98, tiers: 9, tone: 'mid', dd: '3.8s', dl: '1.5s' },
  { x: 379, y: 554, rot: 42, scale: 0.94, stemLen: 90, tiers: 8, tone: 'deep', dd: '4.3s', dl: '0.7s' },
  { x: 381, y: 556, rot: 56, scale: 0.84, stemLen: 80, tiers: 7, tone: 'soft', dd: '3.9s', dl: '1.0s' },
  // Front shorter fuller sprigs for lush layered bouquet volume
  { x: 362, y: 558, rot: -25, scale: 0.92, stemLen: 72, tiers: 7, tone: 'mid', dd: '3.4s', dl: '0.8s' },
  { x: 369, y: 559, rot: -2, scale: 0.96, stemLen: 76, tiers: 8, tone: 'soft', dd: '3.6s', dl: '0.1s' },
  { x: 375, y: 558, rot: 22, scale: 0.92, stemLen: 72, tiers: 7, tone: 'deep', dd: '3.5s', dl: '1.4s' },
];

const LAVENDER_PALETTES = {
  deep: { calyx: '#5f3299', main: '#8248c7', light: '#b88cf0', tip: '#dfc6ff' },
  mid: { calyx: '#6f3eb0', main: '#9b63de', light: '#caa3f8', tip: '#ead8ff' },
  soft: { calyx: '#804fc0', main: '#b280ee', light: '#dcc0fc', tip: '#f6ecff' },
} as const;

export function HeroSection({
  lang = 'id',
  onSelectTopic,
  onOpenConsult,
}: HeroSectionProps) {
  const fxRightRef = useRef<HTMLDivElement | null>(null);
  const petalCanvasRef = useRef<LavenderPetalCanvasHandle | null>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      setLit(true);
      return;
    }
    const litTimer = window.setTimeout(() => setLit(true), 2100);

    const fx = fxRightRef.current;
    if (!fx) return () => clearTimeout(litTimer);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    // Gentle ambient stars
    for (let i = 0; i < 10; i++) {
      const el = document.createElement('span');
      el.className = 'fx-star';
      const z = rnd(10, 19);
      el.style.cssText = `left:${rnd(6, 92)}%;top:${rnd(4, 78)}%;width:${z}px;height:${z}px;opacity:.75;color:${pick(FX_COLORS)};--d:${rnd(1.9, 3.4)}s;--dl:${rnd(0, 2.8)}s`;
      el.innerHTML = STAR_SVG;
      fx.appendChild(el);
    }

    const spawnHeart = () => {
      if (document.hidden || fx.childElementCount > 24) return;
      const el = document.createElement('span');
      el.className = 'fx-heart';
      const z = rnd(7, 12);
      el.style.cssText = `left:${rnd(10, 88)}%;bottom:${rnd(8, 42)}%;width:${z}px;height:${z}px;color:${pick(['#ff5fa8', '#e0368f', '#ff8cc6', '#c64fd6', '#f2509b'])};--d:${rnd(3.6, 5.8)}s;--x:${rnd(-28, 28)}px;--r:${rnd(-18, 18)}deg`;
      el.innerHTML = HEART_SVG;
      fx.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    };

    const heartTimers: number[] = [];
    for (let i = 0; i < 2; i++) {
      heartTimers.push(window.setTimeout(spawnHeart, i * 420));
    }

    const heartInterval = window.setInterval(spawnHeart, 1400);

    return () => {
      clearTimeout(litTimer);
      heartTimers.forEach((t) => clearTimeout(t));
      clearInterval(heartInterval);
      fx.innerHTML = '';
    };
  }, []);

  const handleArtBurst = (ev: React.MouseEvent<HTMLButtonElement>) => {
    const fx = fxRightRef.current;
    if (!fx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = fx.getBoundingClientRect();
    const x = ev.clientX ? ev.clientX - rect.left : rect.width / 2;
    const y = ev.clientY ? ev.clientY - rect.top : rect.height / 2;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

    petalCanvasRef.current?.burstAt(
      ev.clientX || rect.left + rect.width / 2,
      ev.clientY || rect.top + rect.height / 2,
      34
    );

    for (let i = 0; i < 14; i++) {
      const el = document.createElement('span');
      el.className = 'fx-pop';
      const z = rnd(8, 15);
      const angle = rnd(0, Math.PI * 2);
      const dist = rnd(56, 150);
      el.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;color:${pick(FX_COLORS)};--x:${Math.cos(angle) * dist}px;--y:${Math.sin(angle) * dist}px;--r:${rnd(-60, 60)}deg`;
      el.innerHTML = i % 3 ? HEART_SVG : STAR_SVG;
      fx.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }
  };

  return (
    <section id="beranda" className="relative w-full overflow-x-clip">
      {/* Abundant falling lavender petals cascading edge-to-edge from top behind the frosted-glass header */}
      <LavenderPetalCanvas
        ref={petalCanvasRef}
        count={190}
        className="absolute -top-[74px] bottom-0 left-0 right-0 z-[12] h-[calc(100%+74px)] w-full"
      />

      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-stretch px-4 pt-3 sm:px-6 sm:pt-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      {/* Left column: kicker, monumental headline, CTAs */}
      <div className="relative z-10 flex flex-col justify-center gap-5 pb-8 pt-1 sm:gap-7 sm:pb-10 sm:pt-2 lg:pb-12">

        <div className="font-mono-label text-[12px] tracking-[0.02em] text-[#141414] sm:text-[13px]">
          {lang === 'en' ? (
            <>
              FREE LEGAL AID,
              <br />
              PSYCHOSOCIAL SUPPORT,
              <br />
              AND RIGHTS PROTECTION.
            </>
          ) : (
            <>
              LAYANAN BANTUAN HUKUM,
              <br />
              PENDAMPINGAN PSIKOLOGIS,
              <br />
              DAN PERLINDUNGAN HAK.
            </>
          )}
          <span className="mt-2.5 block h-[2px] w-9 bg-current" aria-hidden="true" />
        </div>

        <h1
          className="font-display hero-wave-go mt-0.5 text-[clamp(36px,10.2vw,52px)] leading-[1.03] text-[#141414] sm:mt-1 sm:text-[clamp(48px,6.4vw,92px)] sm:leading-[0.92]"
          aria-label="Ruang aman, bantuan nyata, keadilan untuk semua."
        >
          <span className="hero-line hero-line-1 block">
            <AnimatedChars text="Ruang" baseDelay={0.12} stepDelay={0.036} seed={1} />
          </span>
          <span className="hero-line hero-line-2 block">
            <AnimatedChars text="aman," baseDelay={0.3} stepDelay={0.036} seed={2} />
          </span>
          <span className="hero-line hero-line-3 block whitespace-nowrap text-[#8440c6]">
            <AnimatedChars
              text="bantuan nyata,"
              baseDelay={0.48}
              stepDelay={0.034}
              seed={3}
            />
          </span>
          <span className="hero-line hero-line-4 block">
            <AnimatedChars text="keadilan" baseDelay={0.92} stepDelay={0.036} seed={4} />
          </span>
          <span className="hero-line hero-line-5 block whitespace-nowrap">
            <AnimatedChars text="untuk " baseDelay={1.2} stepDelay={0.036} seed={5} />
            <span className={`relative inline-block ${lit ? 'semua-lit' : ''}`}>
              <AnimatedChars text="semua." baseDelay={1.42} stepDelay={0.04} seed={6} />
              <svg
                className="brush-underline pointer-events-none absolute -bottom-[0.2em] -left-[2%] h-[0.28em] w-[104%] overflow-visible"
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  pathLength={1}
                  d="M4 12 C 70 4 150 18 220 9 S 280 6 296 11"
                  fill="none"
                  stroke="#9b5de5"
                  strokeWidth={7}
                  strokeLinecap="round"
                  filter="url(#wc)"
                />
              </svg>
            </span>
          </span>
        </h1>

        {/* Mobile quiet editorial values line */}
        <p className="font-mono-label m-0 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6b2ea8] lg:hidden">
          Inklusif · Afirmatif · Aman · Tanpa Diskriminasi
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3">
          <a
            href="#bantuan"
            onClick={() => onSelectTopic('Pendampingan hukum')}
            className="liquid-btn-lav font-display inline-flex min-h-[46px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[14.5px] tracking-[0.03em] text-[#141414] sm:min-h-[48px] sm:gap-2.5 sm:px-6 sm:text-[17px]"
          >
            <span className="relative z-10">
              {lang === 'en' ? 'Request Help' : 'Ajukan bantuan'}
            </span>
            <svg className="relative z-10 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true">
              <use href="#arr" />
            </svg>
          </a>
          <button
            type="button"
            onClick={onOpenConsult}
            className="liquid-btn-clear font-display inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[14.5px] tracking-[0.03em] text-[#141414] sm:min-h-[48px] sm:gap-2.5 sm:px-6 sm:text-[17px]"
          >
            <svg className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#7a3fb8] sm:h-4 sm:w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 5h16v11H9l-5 4z"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              />
            </svg>
            <span className="relative z-10">
              {lang === 'en' ? 'Online Consult' : 'Konsultasi daring'}
            </span>
          </button>
        </div>
      </div>

      {/* Right column: watercolor embrace artwork + animated daisies + atmospheric petals */}
      <div className="relative order-first mx-auto mb-1 w-full max-w-[300px] self-end sm:mb-0 sm:max-w-[420px] lg:order-none lg:-ml-[8%] lg:max-w-none">
        <button
          type="button"
          onClick={handleArtBurst}
          aria-label="Ilustrasi cat air lima transpuan Indonesia beragam ekspresi saling merangkul dengan hangat — klik untuk memunculkan kelopak solidaritas"
          className="hero-art-mask group relative block w-full cursor-pointer border-0 bg-transparent p-0 text-left focus-visible:outline-none"
        >
          <div className="relative aspect-[645/602] w-full overflow-hidden bg-gradient-to-br from-[#fdf8f8] via-[#f6e8fb] to-[#fdf8f8]">
            <img
              src={ASSETS.heroEmbrace}
              alt="Ilustrasi cat air lima transpuan Indonesia lintas generasi dan wilayah, termasuk transpuan berjenggot dan transpuan Indonesia Timur khas Melanesia yang saling merangkul hangat dengan pita solidaritas"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center mix-blend-multiply"
            />

            {/* Swaying watercolor lavender flower bouquet matching the lavender advocacy theme */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 645 602"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="lavMist" cx="50%" cy="52%" r="50%">
                  <stop offset="0%" stopColor="#efe0fc" stopOpacity="0.82" />
                  <stop offset="65%" stopColor="#f5e3fa" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#fdf8f8" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="lavRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e5c8ff" />
                  <stop offset="50%" stopColor="#b97ef0" />
                  <stop offset="100%" stopColor="#894cc7" />
                </linearGradient>
                <filter id="lavSoft" x="-25%" y="-25%" width="150%" height="150%">
                  <feDropShadow
                    dx="0"
                    dy="2"
                    stdDeviation="2.2"
                    floodColor="#6b34a8"
                    floodOpacity="0.28"
                  />
                </filter>
              </defs>

              <g transform="translate(-14 -4)">
                {/* Soft pastel watercolor wash behind the lavender bouquet */}
                <ellipse cx="368" cy="524" rx="132" ry="68" fill="url(#lavMist)" />

                {/* Silvery-sage slender lavender foliage leaves behind stems */}
                <g filter="url(#lavSoft)" opacity="0.9">
                  <path
                    d="M364 558 C332 536 300 520 264 510 C294 528 328 548 360 562 Z"
                    fill="#88ab8b"
                    stroke="#618566"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M365 556 C336 520 314 494 290 474 C310 502 334 532 362 560 Z"
                    fill="#9bb99c"
                    stroke="#6c8f70"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M372 558 C404 536 436 520 472 510 C442 528 408 548 376 562 Z"
                    fill="#88ab8b"
                    stroke="#618566"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M371 556 C400 520 422 494 446 474 C426 502 402 532 374 560 Z"
                    fill="#9bb99c"
                    stroke="#6c8f70"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M362 560 C324 552 292 554 268 564 C298 562 330 564 362 565 Z"
                    fill="#789c7c"
                    stroke="#597a5d"
                    strokeWidth="0.8"
                  />
                  <path
                    d="M374 560 C412 552 444 554 468 564 C438 562 406 564 374 565 Z"
                    fill="#789c7c"
                    stroke="#597a5d"
                    strokeWidth="0.8"
                  />
                </g>

                {/* Swaying botanical lavender floral spikes */}
                <g className="lavender-bouquet" filter="url(#lavSoft)">
                  {LAVENDER_SPRIGS.map((sprig, idx) => {
                    const pal = LAVENDER_PALETTES[sprig.tone];
                    const spikeStart = sprig.stemLen * 0.36;
                    const spikeSpan = sprig.stemLen * 0.64;

                    return (
                      <g
                        key={idx}
                        className="lav-sprig"
                        style={
                          { '--dd': sprig.dd, '--dl': sprig.dl } as React.CSSProperties
                        }
                        transform={`translate(${sprig.x} ${sprig.y}) rotate(${sprig.rot}) scale(${sprig.scale})`}
                      >
                        <g>
                          {/* Slender sage stem with subtle curve */}
                          <path
                            d={`M 0 18 Q ${idx % 2 === 0 ? -3 : 3} ${-sprig.stemLen * 0.45} 0 ${-sprig.stemLen}`}
                            fill="none"
                            stroke="#6c9070"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                          />
                          {/* Pair of tiny narrow sage leaves along lower stalk */}
                          <path
                            d={`M 0 ${-sprig.stemLen * 0.16} Q -9 ${-sprig.stemLen * 0.25} -13 ${-sprig.stemLen * 0.34} Q -5 ${-sprig.stemLen * 0.24} 0 ${-sprig.stemLen * 0.2} Z`}
                            fill="#85a888"
                          />
                          <path
                            d={`M 0 ${-sprig.stemLen * 0.22} Q 9 ${-sprig.stemLen * 0.31} 12 ${-sprig.stemLen * 0.4} Q 5 ${-sprig.stemLen * 0.3} 0 ${-sprig.stemLen * 0.26} Z`}
                            fill="#97b799"
                          />

                          {/* Layered whorls of watercolor teardrop lavender florets */}
                          {Array.from({ length: sprig.tiers }).map((_, t) => {
                            const frac = t / Math.max(1, sprig.tiers - 1);
                            const yPos = -(spikeStart + frac * spikeSpan);
                            // Taper floret size softly from plump base to delicate budding tip
                            const size = 1.08 - frac * 0.56;
                            const spread = 6.2 * (1 - frac * 0.52);

                            return (
                              <g key={t} transform={`translate(0 ${yPos.toFixed(1)})`}>
                                {/* Left floret bud */}
                                <ellipse
                                  cx={-spread}
                                  cy={1.4}
                                  rx={3.5 * size}
                                  ry={5.6 * size}
                                  transform={`rotate(-34 ${(-spread).toFixed(1)} 1.4)`}
                                  fill={pal.calyx}
                                  opacity="0.92"
                                />
                                <ellipse
                                  cx={-spread - 0.8}
                                  cy={0.4}
                                  rx={3.2 * size}
                                  ry={5.0 * size}
                                  transform={`rotate(-28 ${(-spread - 0.8).toFixed(1)} 0.4)`}
                                  fill={t % 2 === 0 ? pal.main : pal.light}
                                />
                                {/* Right floret bud */}
                                <ellipse
                                  cx={spread}
                                  cy={1.0}
                                  rx={3.5 * size}
                                  ry={5.6 * size}
                                  transform={`rotate(34 ${spread.toFixed(1)} 1.0)`}
                                  fill={pal.calyx}
                                  opacity="0.92"
                                />
                                <ellipse
                                  cx={spread + 0.8}
                                  cy={0.0}
                                  rx={3.2 * size}
                                  ry={5.0 * size}
                                  transform={`rotate(28 ${(spread + 0.8).toFixed(1)} 0.0)`}
                                  fill={t % 2 === 0 ? pal.light : pal.main}
                                />
                                {/* Center front plump petal with sunlit watercolor highlight */}
                                <ellipse
                                  cx={0}
                                  cy={-0.6}
                                  rx={3.6 * size}
                                  ry={5.4 * size}
                                  fill={pal.main}
                                  stroke={pal.calyx}
                                  strokeWidth="0.45"
                                  strokeOpacity="0.45"
                                />
                                <ellipse
                                  cx={-0.7 * size}
                                  cy={-1.6 * size}
                                  rx={1.5 * size}
                                  ry={2.6 * size}
                                  fill={pal.tip}
                                  opacity="0.82"
                                />
                              </g>
                            );
                          })}

                          {/* Delicate apical top lavender bud */}
                          <ellipse
                            cx={0}
                            cy={-(sprig.stemLen + 4.5)}
                            rx={2.7}
                            ry={5.2}
                            fill={pal.light}
                            stroke={pal.calyx}
                            strokeWidth="0.45"
                            strokeOpacity="0.5"
                          />
                          <ellipse
                            cx={-0.5}
                            cy={-(sprig.stemLen + 5.6)}
                            rx={1.1}
                            ry={2.2}
                            fill={pal.tip}
                            opacity="0.9"
                          />
                        </g>
                      </g>
                    );
                  })}
                </g>

                {/* Hand-tied translucent lavender silk ribbon bow securing the bouquet */}
                <g filter="url(#lavSoft)" transform="translate(368 558)">
                  {/* Flowing ribbon tails */}
                  <path
                    d="M -6 3 C -20 14 -34 20 -46 28 C -36 27 -24 23 -12 14 Z"
                    fill="url(#lavRibbon)"
                    opacity="0.92"
                  />
                  <path
                    d="M 6 3 C 20 14 34 20 46 28 C 36 27 24 23 12 14 Z"
                    fill="url(#lavRibbon)"
                    opacity="0.92"
                  />
                  {/* Left & right soft ribbon loops */}
                  <path
                    d="M -3 0 C -18 -11 -32 -7 -29 4 C -26 12 -12 9 -3 3 Z"
                    fill="url(#lavRibbon)"
                    stroke="#6f3eb0"
                    strokeWidth="0.7"
                    strokeOpacity="0.55"
                  />
                  <path
                    d="M 3 0 C 18 -11 32 -7 29 4 C 26 12 12 9 3 3 Z"
                    fill="url(#lavRibbon)"
                    stroke="#6f3eb0"
                    strokeWidth="0.7"
                    strokeOpacity="0.55"
                  />
                  {/* Silk knot */}
                  <rect
                    x="-7"
                    y="-4.5"
                    width="14"
                    height="9.5"
                    rx="4.2"
                    fill="#a86ce8"
                    stroke="#f3e6ff"
                    strokeWidth="0.9"
                  />
                </g>
              </g>
            </svg>
          </div>
        </button>

        {/* Canvas fairy dust */}
        <FairyDustCanvas className="absolute inset-0 z-[1] h-full w-full" density={22} />

        {/* Sparkles, hearts, and lavender petals */}
        <div
          ref={fxRightRef}
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
          aria-hidden="true"
        />

        {/* Top-right mono editorial tags (matching reference) */}
        <div className="font-mono-label pointer-events-none absolute right-2 top-1 z-[2] hidden text-left font-bold uppercase tracking-[0.03em] text-[#141414] lg:block">
          <span className="block">Inklusif</span>
          <span className="block">Afirmatif</span>
          <span className="block">Aman</span>
          <span className="block">Tanpa</span>
          <span className="block">Diskriminasi</span>
          <span className="mt-2.5 block h-[2px] w-9 bg-current" aria-hidden="true" />
        </div>
      </div>
      </div>
    </section>
  );
}
