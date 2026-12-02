import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface LavenderPetalCanvasHandle {
  burstAt: (clientX: number, clientY: number, amount?: number) => void;
}

interface LavenderPetalCanvasProps {
  className?: string;
  count?: number;
}

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  depth: number;
  vy: number;
  vxBase: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  rot: number;
  rotSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  cTip: string;
  cBase: string;
  alpha: number;
  variant: 'petal' | 'floret';
  burst: boolean;
  life: number;
  maxLife: number;
}

const LAVENDER_PALETTE: readonly [string, string][] = [
  ['#efe0fd', '#8f52d4'],
  ['#e5cbfb', '#7b3cc4'],
  ['#f7eaff', '#a96ee5'],
  ['#f9def4', '#c978cc'],
  ['#dec1fb', '#6f32b8'],
  ['#f2dcff', '#9c5fdf'],
  ['#e9d3fc', '#b47bf0'],
];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: readonly T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

function makeFallingPetal(
  width: number,
  height: number,
  preScatter: boolean
): PetalParticle {
  const depth = rnd(0.32, 1.0);
  const [cTip, cBase] = pick(LAVENDER_PALETTE);
  const size = 4.2 + depth * 5.6;
  return {
    x: rnd(-24, width + 24),
    y: preScatter ? rnd(-height * 0.1, height * 1.04) : rnd(-48, -8),
    size,
    depth,
    vy: (0.58 + depth * 0.92) * rnd(0.85, 1.2),
    vxBase: rnd(-0.22, 0.42) * (0.6 + depth * 0.55),
    swayAmp: rnd(0.38, 1.02) * (0.6 + depth * 0.55),
    swayFreq: rnd(0.013, 0.03),
    swayPhase: rnd(0, Math.PI * 2),
    rot: rnd(0, Math.PI * 2),
    rotSpeed: rnd(-0.024, 0.024),
    flipPhase: rnd(0, Math.PI * 2),
    flipSpeed: rnd(0.022, 0.055),
    cTip,
    cBase,
    alpha: 0.54 + depth * 0.42,
    variant: Math.random() < 0.24 ? 'floret' : 'petal',
    burst: false,
    life: 0,
    maxLife: 0,
  };
}

function drawLavenderPetal(
  ctx: CanvasRenderingContext2D,
  p: PetalParticle,
  width: number
) {
  const flipScale = 0.28 + Math.abs(Math.cos(p.flipPhase)) * 0.72;
  // Softly dial down opacity over the left headline so every letter stays crisp
  const leftZoneFactor =
    p.x > width * 0.07 && p.x < width * 0.45 && p.y > 110 && p.y < 510
      ? 0.62
      : 1.0;
  let alpha = p.alpha * leftZoneFactor;

  if (p.burst) {
    const progress = p.life / p.maxLife;
    alpha *= Math.max(0, 1 - progress * progress);
  }

  if (alpha <= 0.02) return;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(flipScale, 1);
  ctx.globalAlpha = Math.min(0.96, alpha);

  const w = p.size * 0.62;
  const h = p.size * 1.26;

  const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
  grad.addColorStop(0, p.cTip);
  grad.addColorStop(0.58, p.cBase);
  grad.addColorStop(1, '#5d269f');

  if (p.variant === 'floret') {
    // Delicate twin-lobed lavender floret bud
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.48);
    ctx.bezierCurveTo(-w * 1.15, h * 0.12, -w * 1.05, -h * 0.52, -w * 0.22, -h * 0.42);
    ctx.quadraticCurveTo(0, -h * 0.15, w * 0.22, -h * 0.42);
    ctx.bezierCurveTo(w * 1.05, -h * 0.52, w * 1.15, h * 0.12, 0, h * 0.48);
    ctx.closePath();
    ctx.fill();

    // Soft bright calyx glint
    ctx.fillStyle = 'rgba(255, 248, 255, 0.52)';
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.04, w * 0.2, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic tapered organic lavender petal
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.52);
    ctx.bezierCurveTo(w * 0.95, -h * 0.22, w * 0.92, h * 0.28, 0, h * 0.54);
    ctx.bezierCurveTo(-w * 0.92, h * 0.28, -w * 0.95, -h * 0.22, 0, -h * 0.52);
    ctx.closePath();
    ctx.fill();

    // Soft translucent highlight along outer rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = Math.max(0.6, p.size * 0.055);
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.4);
    ctx.quadraticCurveTo(w * 0.12, 0, -w * 0.04, h * 0.36);
    ctx.stroke();
  }

  ctx.restore();
}

export const LavenderPetalCanvas = forwardRef<
  LavenderPetalCanvasHandle,
  LavenderPetalCanvasProps
>(function LavenderPetalCanvas({ className = '', count = 96 }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstQueueRef = useRef<{ x: number; y: number; amount: number }[]>([]);

  useImperativeHandle(ref, () => ({
    burstAt(clientX: number, clientY: number, amount = 30) {
      const cv = canvasRef.current;
      if (!cv) return;
      const rect = cv.getBoundingClientRect();
      burstQueueRef.current.push({
        x: clientX - rect.left,
        y: clientY - rect.top,
        amount,
      });
    },
  }));

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let petals: PetalParticle[] = [];
    let lastTs = performance.now();
    let breezeClock = 0;

    const initPetals = () => {
      if (width <= 0 || height <= 0) return;
      const targetCount = width < 640 ? Math.round(count * 0.65) : count;
      petals = [];
      for (let i = 0; i < targetCount; i++) {
        petals.push(makeFallingPetal(width, height, true));
      }
      // Sort by depth once for subtle parallax layering
      petals.sort((a, b) => a.depth - b.depth);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < petals.length; i++) {
        drawLavenderPetal(ctx, petals[i], width);
      }
    };

    const resize = () => {
      const nextW = cv.clientWidth;
      const nextH = cv.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = nextW;
      height = nextH;
      cv.width = Math.max(1, Math.floor(width * dpr));
      cv.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (petals.length === 0) {
        initPetals();
      }
      if (reducedMotion) {
        drawStatic();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    if (reducedMotion) {
      return () => {
        ro.disconnect();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(cv);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (
        !isVisible ||
        document.hidden ||
        document.body.dataset.modalOpen === 'true'
      ) {
        lastTs = now;
        return;
      }

      const dt = Math.min(2.2, Math.max(0.4, (now - lastTs) / 16.667));
      lastTs = now;
      breezeClock += 0.014 * dt;

      // Flush any click-triggered lavender petal flurries
      while (burstQueueRef.current.length > 0) {
        const req = burstQueueRef.current.shift();
        if (!req) break;
        for (let i = 0; i < req.amount; i++) {
          const [cTip, cBase] = pick(LAVENDER_PALETTE);
          const angle = rnd(0, Math.PI * 2);
          const speed = rnd(1.4, 5.2);
          const depth = rnd(0.55, 1.0);
          petals.push({
            x: req.x + rnd(-10, 10),
            y: req.y + rnd(-10, 10),
            size: rnd(5.2, 9.6),
            depth,
            vy: Math.sin(angle) * speed - rnd(0.4, 1.2),
            vxBase: Math.cos(angle) * speed,
            swayAmp: rnd(0.35, 0.85),
            swayFreq: rnd(0.022, 0.045),
            swayPhase: rnd(0, Math.PI * 2),
            rot: rnd(0, Math.PI * 2),
            rotSpeed: rnd(-0.05, 0.05),
            flipPhase: rnd(0, Math.PI * 2),
            flipSpeed: rnd(0.04, 0.09),
            cTip,
            cBase,
            alpha: 0.94,
            variant: i % 4 === 0 ? 'floret' : 'petal',
            burst: true,
            life: 0,
            maxLife: rnd(75, 130),
          });
        }
      }

      // Gentle breathing wind gust across the hero
      const globalGust =
        Math.sin(breezeClock) * 0.26 + Math.sin(breezeClock * 0.43 + 1.3) * 0.16;

      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += p.swayFreq * dt;
        p.flipPhase += p.flipSpeed * dt;
        p.rot += p.rotSpeed * dt;

        if (p.burst) {
          p.life += dt;
          p.vxBase *= Math.pow(0.972, dt);
          p.vy = Math.min(1.45, p.vy + 0.036 * dt);
          p.x += (p.vxBase + Math.sin(p.swayPhase) * p.swayAmp) * dt;
          p.y += p.vy * dt;
          if (p.life >= p.maxLife || p.y > height + 32) {
            petals.splice(i, 1);
            continue;
          }
        } else {
          const sway = Math.sin(p.swayPhase) * p.swayAmp;
          p.x += (p.vxBase + globalGust * p.depth + sway) * dt;
          p.y += p.vy * dt;

          // Wrap gracefully back to the top when fallen past the bottom or sides
          if (p.y > height + 24) {
            const fresh = makeFallingPetal(width, height, false);
            fresh.depth = p.depth;
            fresh.size = 4.2 + p.depth * 5.6;
            fresh.alpha = 0.54 + p.depth * 0.42;
            petals[i] = fresh;
            continue;
          }
          if (p.x > width + 36) p.x = -24;
          else if (p.x < -36) p.x = width + 24;
        }

        drawLavenderPetal(ctx, p, width);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-lavender-petals"
      className={`pointer-events-none block ${className}`}
      aria-hidden="true"
    />
  );
});
