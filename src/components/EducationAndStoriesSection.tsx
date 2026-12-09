import React, { useState } from 'react';
import {
  COMMUNITY_STORIES,
  EDUCATION_ITEMS,
  type CommunityStory,
  type EducationItem,
} from '../data/advocacyContent';
import { POCKET_CARD_RIGHTS } from '../utils/toolkit';
import {
  FairyDustCanvas,
  LAVENDER_FAIRY_COLORS,
  emitLavenderBurst,
} from './WatercolorEffects';

interface EducationAndStoriesSectionProps {
  onOpenEducation: (item: EducationItem) => void;
  onOpenStory: (story: CommunityStory) => void;
}

function EduIcon({ type }: { type: EducationItem['icon'] }) {
  switch (type) {
    case 'law':
      return (
        <svg className="h-8 w-8 text-[#141414]" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M14 4l6 6M11 7l6 6M4 20l8-8M13 6l5 5-3 3-5-5z"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'book':
      return (
        <svg className="h-8 w-8 text-[#141414]" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'play':
      return (
        <svg className="h-8 w-8 text-[#141414]" viewBox="0 0 24 24" aria-hidden="true">
          <rect
            x="3"
            y="4"
            width="18"
            height="13"
            rx="2"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
          />
          <path d="M10 8v5l4-2.5z" fill="currentColor" />
          <path
            d="M8 21h8"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'bulb':
      return (
        <svg className="h-8 w-8 text-[#141414]" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function EduCard({
  item,
  onOpen,
}: {
  item: EducationItem;
  onOpen: (item: EducationItem) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const handleOpenWithBurst = (ev: React.MouseEvent) => {
    emitLavenderBurst(ev.clientX, ev.clientY, 'intense');
    onOpen(item);
  };

  return (
    <article
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={(ev) => {
        if (item.actionType !== 'faq') {
          handleOpenWithBurst(ev);
        } else {
          emitLavenderBurst(ev.clientX, ev.clientY, 'normal');
        }
      }}
      className="liquid-glass liquid-glass-hover group relative flex cursor-pointer flex-col gap-2.5 rounded-2xl p-6"
    >
      <FairyDustCanvas
        mode="hover"
        active={hovered}
        intense
        colors={LAVENDER_FAIRY_COLORS}
        density={48}
        className="absolute -inset-x-6 -bottom-3 -top-10 z-[2] h-[calc(100%+52px)] w-[calc(100%+48px)]"
      />
      <span className="icb-dot relative z-10">
        <EduIcon type={item.icon} />
      </span>
      <h3 className="relative z-10 m-0 text-[19px] font-bold text-[#141414]">
        {item.title}
      </h3>
      <p className="relative z-10 m-0 flex-1 text-[15px] leading-[1.55] text-[#2f2737]">
        {item.summary}
      </p>
      {item.actionType === 'faq' ? (
        <a
          href="#faq"
          onClick={(ev) => ev.stopPropagation()}
          className="liquid-btn-glass-crystal relative z-10 mt-2 inline-flex min-h-[40px] self-start items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#141414] no-underline hover:text-[#642ca0]"
        >
          <span className="relative z-10">Baca</span>
          <svg
            className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <use href="#arr" />
          </svg>
        </a>
      ) : (
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            handleOpenWithBurst(ev);
          }}
          className="liquid-btn-glass-crystal relative z-10 mt-2 inline-flex min-h-[40px] cursor-pointer self-start items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#141414] hover:text-[#642ca0]"
        >
          <span className="relative z-10">
            {item.id === 'artikel-video' ? 'Tonton & baca' : 'Baca panduan'}
          </span>
          <svg
            className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <use href="#arr" />
          </svg>
        </button>
      )}
    </article>
  );
}

function StoryCard({
  story,
  onOpen,
}: {
  story: CommunityStory;
  onOpen: (story: CommunityStory) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const extraIllustrations = story.chapters
    .map((c) => c.illustration)
    .filter((ill): ill is NonNullable<typeof ill> => Boolean(ill));

  const totalIllustrations = 1 + extraIllustrations.length;

  const handleOpenStory = (ev: React.MouseEvent) => {
    emitLavenderBurst(ev.clientX, ev.clientY, 'intense');
    onOpen(story);
  };

  return (
    <article
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={handleOpenStory}
      className="liquid-glass liquid-glass-hover group relative flex cursor-pointer flex-col rounded-2xl"
    >
      <FairyDustCanvas
        mode="hover"
        active={hovered}
        intense
        colors={LAVENDER_FAIRY_COLORS}
        density={64}
        className="absolute -inset-x-6 -bottom-3 -top-10 z-[3] h-[calc(100%+52px)] w-[calc(100%+48px)]"
      />
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-t-[15px] bg-[#ead6f8]/60">
        <img
          src={story.image}
          alt={story.imageAlt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${story.kbClass}`}
          style={{ objectPosition: story.imagePosition }}
        />
      </div>

      {/* Inline 2-scene illustration preview strip */}
      {extraIllustrations.length > 0 && (
        <div className="grid grid-cols-2 gap-1 border-b border-white/45 bg-white/20 p-1 backdrop-blur-sm">
          {extraIllustrations.slice(0, 2).map((ill) => (
            <div
              key={ill.src}
              className="aspect-[16/8.5] overflow-hidden rounded-[3px] bg-[#ead6f8]"
            >
              <img
                src={ill.src}
                alt={ill.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                style={{ objectPosition: ill.position ?? '50% 40%' }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 flex flex-1 flex-col gap-2.5 p-6">
        <div className="font-mono-label flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-bold uppercase tracking-[0.03em] text-[#6b2ea8]">
          <span>{story.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-normal normal-case tracking-normal text-[#352c3d]">
            {story.readingTime}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-normal normal-case tracking-normal text-[#352c3d] tabular-nums">
            {totalIllustrations} ilustrasi
          </span>
        </div>
        <h3 className="m-0 text-[21px] font-bold leading-[1.25] text-[#141414]">
          “{story.title}”
        </h3>
        <p className="m-0 flex-1 text-[15px] leading-[1.58] text-[#2c2433]">
          {story.excerpt}
        </p>
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            handleOpenStory(ev);
          }}
          className="btn-3d-glass-lavender mt-2 inline-flex min-h-[42px] cursor-pointer self-start items-center gap-2 rounded-full px-5 text-sm font-bold tracking-[0.015em] text-white"
        >
          <span className="relative z-10">Baca cerita lengkap</span>
          <svg
            className="relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <use href="#arr" />
          </svg>
        </button>
      </div>
    </article>
  );
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawLavenderSprig(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rotationRad: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotationRad);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Delicate stem
  ctx.strokeStyle = 'rgba(232, 204, 255, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(6, 56, 0, -18);
  ctx.stroke();

  // Soft lavender buds climbing the stem
  const buds: [number, number, number, number, number][] = [
    [-11, 74, 8, 13, -0.5],
    [12, 68, 8, 13, 0.5],
    [-10, 50, 7.5, 12, -0.45],
    [11, 44, 7.5, 12, 0.45],
    [-9, 26, 7, 11, -0.4],
    [10, 20, 7, 11, 0.4],
    [-7, 4, 6, 9.5, -0.35],
    [8, -2, 6, 9.5, 0.35],
    [0, -20, 6.5, 10, 0],
  ];
  for (const [bx, by, rx, ry, rot] of buds) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    const budGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, ry);
    budGrad.addColorStop(0, '#f7e9ff');
    budGrad.addColorStop(0.55, '#d5a4ff');
    budGrad.addColorStop(1, '#9d59de');
    ctx.fillStyle = budGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawScalesEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Translucent 3D lavender crystal badge
  drawRoundedRectPath(ctx, -34, -34, 68, 68, 18);
  const badgeGrad = ctx.createLinearGradient(-34, -34, 34, 34);
  badgeGrad.addColorStop(0, 'rgba(248, 232, 255, 0.38)');
  badgeGrad.addColorStop(0.5, 'rgba(195, 145, 236, 0.28)');
  badgeGrad.addColorStop(1, 'rgba(132, 64, 198, 0.48)');
  ctx.fillStyle = badgeGrad;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.stroke();

  // Top glossy reflection arc inside badge
  drawRoundedRectPath(ctx, -29, -30, 58, 24, 12);
  const gloss = ctx.createLinearGradient(0, -30, 0, -6);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gloss;
  ctx.fill();

  // Crisp shield & justice scale lines
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Center pillar & base
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 17);
  ctx.moveTo(-11, 17);
  ctx.lineTo(11, 17);
  ctx.moveTo(-17, -7);
  ctx.lineTo(17, -7);
  ctx.stroke();

  // Left and right balance triangles + bowls
  ctx.beginPath();
  ctx.moveTo(-17, -7);
  ctx.lineTo(-22, 6);
  ctx.lineTo(-12, 6);
  ctx.closePath();
  ctx.moveTo(17, -7);
  ctx.lineTo(12, 6);
  ctx.lineTo(22, 6);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-17, 6, 5.2, 0, Math.PI, false);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(17, 6, 5.2, 0, Math.PI, false);
  ctx.fill();

  // Delicate heart crest at top of scales
  ctx.fillStyle = '#ffd5f2';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.bezierCurveTo(-5, -19, -9, -15, -4, -10.5);
  ctx.lineTo(0, -7.5);
  ctx.lineTo(4, -10.5);
  ctx.bezierCurveTo(9, -15, 5, -19, 0, -14);
  ctx.fill();

  ctx.restore();
}

function downloadPocketCardPng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  // 1. Lush Royal Purple & Amethyst editorial gradient backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#2a0d4f');
  bgGrad.addColorStop(0.36, '#481d82');
  bgGrad.addColorStop(0.72, '#622ea6');
  bgGrad.addColorStop(1, '#301059');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Layered luminous lavender & pastel orchid watercolor washes
  const washes: [number, number, number, string, string][] = [
    [160, 110, 420, 'rgba(216, 172, 255, 0.42)', 'rgba(138, 72, 212, 0)'],
    [1040, 140, 460, 'rgba(234, 190, 255, 0.46)', 'rgba(166, 98, 232, 0)'],
    [980, 680, 440, 'rgba(244, 174, 224, 0.34)', 'rgba(195, 145, 236, 0)'],
    [220, 700, 390, 'rgba(195, 145, 236, 0.36)', 'rgba(72, 29, 130, 0)'],
  ];
  for (const [wx, wy, wr, c0, c1] of washes) {
    const g = ctx.createRadialGradient(wx, wy, 10, wx, wy, wr);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Soft sweeping silk lavender light ribbons in background
  ctx.save();
  ctx.strokeStyle = 'rgba(235, 206, 255, 0.14)';
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(-60, 620);
  ctx.bezierCurveTo(320, 490, 740, 740, W + 80, 420);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(248, 214, 255, 0.1)';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(-40, 190);
  ctx.bezierCurveTo(360, 60, 780, 260, W + 60, 100);
  ctx.stroke();
  ctx.restore();

  // 4. Delicate botanical lavender sprigs at top-right & bottom-left corners
  drawLavenderSprig(ctx, 1126, 96, 1.05, 0.36, 0.65);
  drawLavenderSprig(ctx, 1086, 62, 0.82, 0.68, 0.48);
  drawLavenderSprig(ctx, 74, 696, 0.92, -2.55, 0.55);

  // 5. Outer frosted lavender crystal-glass frame
  const cardX = 42;
  const cardY = 38;
  const cardW = W - 84;
  const cardH = H - 76;

  ctx.save();
  ctx.shadowColor = 'rgba(16, 4, 36, 0.48)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 30);
  const glassFill = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  glassFill.addColorStop(0, 'rgba(255, 255, 255, 0.17)');
  glassFill.addColorStop(0.45, 'rgba(224, 186, 255, 0.1)');
  glassFill.addColorStop(1, 'rgba(34, 12, 66, 0.28)');
  ctx.fillStyle = glassFill;
  ctx.fill();
  ctx.restore();

  // Frosted bevel border + top luminous crystal edge
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 30);
  const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  borderGrad.addColorStop(0.5, 'rgba(222, 180, 255, 0.48)');
  borderGrad.addColorStop(1, 'rgba(246, 192, 232, 0.56)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Top decorative lavender-gold accent strip clipped to top edge
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 30);
  ctx.clip();
  const topRibbon = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  topRibbon.addColorStop(0, '#e3beff');
  topRibbon.addColorStop(0.5, '#f6c2e7');
  topRibbon.addColorStop(1, '#c391ec');
  ctx.fillStyle = topRibbon;
  ctx.fillRect(cardX, cardY, cardW, 8);
  ctx.restore();

  // 6. Header Lockup: 3D Crystal Scales Emblem + Kicker + High-Contrast White Title
  drawScalesEmblem(ctx, 114, 126);

  ctx.fillStyle = '#f2ddff';
  ctx.font = 'bold 17px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    'KARTU SAKU HAK HUKUM  ·  ADVOKASI TRANSPUAN & KELOMPOK TERTINDAS',
    168,
    108
  );

  ctx.save();
  ctx.shadowColor = 'rgba(24, 6, 48, 0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 41px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText('TAHU HAKMU SAAT DIPERIKSA APARAT', 168, 154);
  ctx.restore();

  // Luminous lavender divider
  const divGrad = ctx.createLinearGradient(80, 184, W - 80, 184);
  divGrad.addColorStop(0, 'rgba(240, 214, 255, 0.65)');
  divGrad.addColorStop(0.6, 'rgba(220, 178, 255, 0.35)');
  divGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 184);
  ctx.lineTo(W - 80, 184);
  ctx.stroke();

  // Helper to wrap text cleanly into lines
  const getWrappedLines = (text: string, maxWidth: number): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  // 7. Draw each of the 4 rights in high-contrast frosted royal-violet glass rows
  let rowY = 206;
  const rowX = 78;
  const rowW = W - 156;
  const textX = rowX + 86;
  const textMaxW = rowW - 114;
  const lineHeight = 31;

  POCKET_CARD_RIGHTS.forEach((right, idx) => {
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    const lines = getWrappedLines(right, textMaxW);
    const rowH = Math.max(82, lines.length * lineHeight + 30);

    // Translucent deep amethyst frosted row for unmistakable white-text legibility
    drawRoundedRectPath(ctx, rowX, rowY, rowW, rowH, 18);
    const rowGrad = ctx.createLinearGradient(rowX, rowY, rowX + rowW, rowY + rowH);
    rowGrad.addColorStop(0, 'rgba(28, 10, 54, 0.56)');
    rowGrad.addColorStop(1, 'rgba(54, 22, 98, 0.44)');
    ctx.fillStyle = rowGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 200, 255, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Glowing pastel-lavender numbered pill badge
    const badgeSize = 48;
    const badgeX = rowX + 19;
    const badgeY = rowY + (rowH - badgeSize) / 2;
    drawRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, 14);
    const numGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX, badgeY + badgeSize);
    numGrad.addColorStop(0, '#f3dfff');
    numGrad.addColorStop(1, '#cfa0f8');
    ctx.fillStyle = numGrad;
    ctx.fill();

    ctx.fillStyle = '#2a0d4f';
    ctx.font = 'bold 21px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, badgeX + badgeSize / 2, badgeY + badgeSize / 2 + 1);

    // Crisp pure-white right statement
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    const textBlockH = lines.length * lineHeight;
    let ty = rowY + (rowH - textBlockH) / 2 + 23;
    for (const line of lines) {
      ctx.fillText(line, textX, ty);
      ty += lineHeight;
    }

    rowY += rowH + 14;
  });

  // 8. High-Contrast Royal Lavender & Rose Emergency Strip at bottom
  const barY = Math.max(rowY + 6, 646);
  const barH = 70;
  drawRoundedRectPath(ctx, rowX, barY, rowW, barH, 18);
  const barGrad = ctx.createLinearGradient(rowX, barY, rowX + rowW, barY);
  barGrad.addColorStop(0, 'rgba(186, 36, 86, 0.72)');
  barGrad.addColorStop(0.42, 'rgba(118, 36, 152, 0.78)');
  barGrad.addColorStop(1, 'rgba(72, 24, 128, 0.84)');
  ctx.fillStyle = barGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 214, 238, 0.62)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Emergency 112 luminous pill inside bar
  drawRoundedRectPath(ctx, rowX + 16, barY + 13, 198, 44, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#9c1942';
  ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DARURAT: 112', rowX + 16 + 99, barY + 35);

  // 24/7 Hotline & WhatsApp crisp white label
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    'HOTLINE & WA 24 JAM: 0821-3719-2562',
    rowX + 236,
    barY + 35
  );

  // Subtle reassuring footer caption inside card frame
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(242, 224, 255, 0.88)';
  ctx.font = '500 14px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Simpan di galeri ponsel agar tetap terbaca tanpa internet  ·  Layanan gratis, aman & rahasia  ·  UUD 1945 Pasal 28D',
    W / 2,
    H - 52
  );

  const link = document.createElement('a');
  link.download = 'kartu-saku-hak-hukum.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function EducationAndStoriesSection({
  onOpenEducation,
  onOpenStory,
}: EducationAndStoriesSectionProps) {
  const [cardNotice, setCardNotice] = useState<string | null>(null);

  const handleDownloadCard = () => {
    downloadPocketCardPng();
    setCardNotice('Kartu saku berhasil diunduh sebagai gambar PNG.');
    window.setTimeout(() => setCardNotice(null), 4000);
  };

  const handleCopyRights = async () => {
    const text = [
      'KARTU SAKU HAK HUKUM (Advokasi Transpuan & Kelompok Tertindas)',
      ...POCKET_CARD_RIGHTS.map((r, i) => `${i + 1}. ${r}`),
      'Darurat Nasional: 112 | Hotline & WA 24 Jam: 0821-3719-2562',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCardNotice('Ringkasan hak telah disalin ke papan klip.');
    } catch {
      setCardNotice('Gunakan tombol Unduh PNG untuk menyimpan kartu saku.');
    }
    window.setTimeout(() => setCardNotice(null), 4000);
  };

  return (
    <>
      {/* Edukasi & Informasi */}
      <section id="edukasi" className="lavband mt-14 py-12 sm:py-16 lg:py-20">
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div className="relative">
              <FairyDustCanvas
                className="absolute -inset-x-6 -inset-y-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
                density={16}
              />
              <h2 className="font-display wash-heading text-[clamp(36px,4.6vw,56px)] text-[#141414]">
                Edukasi &amp; informasi
              </h2>
            </div>
            <p className="m-0 max-w-[46ch] text-[15.5px] leading-[1.55] text-[#2f2737]">
              Panduan, artikel, dan sumber terpercaya seputar hak, perlindungan, dan
              langkah aman saat menghadapi masalah hukum.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {EDUCATION_ITEMS.map((item) => (
              <EduCard key={item.id} item={item} onOpen={onOpenEducation} />
            ))}
          </div>

          {/* Downloadable Pocket Rights Card ("Kartu Saku Tahu Hakmu") in Smoked Liquid Glass */}
          <div className="liquid-glass-dark mt-10 grid grid-cols-1 items-center gap-6 rounded-2xl p-5 text-white sm:gap-8 sm:p-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="font-mono-label text-[11px] font-bold uppercase tracking-[0.06em] text-[#e1bdfb] sm:text-[11.5px]">
                KARTU SAKU DIGITAL · SIAP SIMPAN DI PONSEL
              </div>
              <h3 className="font-display mb-0 mt-2 text-[clamp(28px,3.2vw,42px)] leading-[0.98] text-white">
                Simpan kartu hak hukum Anda untuk kondisi darurat
              </h3>
              <p className="mb-5 mt-3 max-w-[44ch] text-[14.5px] leading-[1.6] text-[#e2d9ea] sm:text-[15px]">
                Unduh kartu saku beresolusi tinggi ke galeri ponsel agar hak dasar
                saat diperiksa aparat dan nomor darurat tetap bisa dibaca meski
                tanpa sinyal internet.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className="liquid-btn-lav font-display inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414] sm:w-auto"
                >
                  <span className="relative z-10">Unduh Kartu Saku (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyRights()}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/35 bg-white/12 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/22 sm:w-auto"
                >
                  Salin ringkasan hak
                </button>
              </div>
              {cardNotice && (
                <p
                  role="status"
                  className="mb-0 mt-3 text-sm font-medium text-[#e6c4ff]"
                >
                  {cardNotice}
                </p>
              )}
            </div>

            {/* Live Editorial Preview of the Pocket Card */}
            <div className="border-t border-white/15 pt-5 sm:pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <svg
                    className="h-7 w-7 shrink-0 text-[#c391ec]"
                    aria-hidden="true"
                  >
                    <use href="#scale" />
                  </svg>
                  <span className="font-mono-label text-[11px] font-bold uppercase tracking-[0.06em] text-[#d6a8f2]">
                    Tahu Hakmu · Hak Dasar Pemeriksaan
                  </span>
                </div>
                <span className="font-mono-label text-[11px] font-medium text-[#ebe2f3] tabular-nums">
                  112 / 0821-3719-2562
                </span>
              </div>
              <ol className="m-0 list-none divide-y divide-white/18 p-0">
                {POCKET_CARD_RIGHTS.map((right, idx) => (
                  <li
                    key={right}
                    className="flex items-start gap-3 py-2.5 text-[13.5px] leading-[1.55] text-[#f2ebf6] sm:text-[14px]"
                  >
                    <span className="font-mono-label shrink-0 font-bold text-[#c391ec] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{right}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Cerita Komunitas */}
      <section
        id="cerita"
        className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div className="relative">
            <FairyDustCanvas
              className="absolute -inset-x-6 -inset-y-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
              density={16}
            />
            <h2 className="font-display wash-heading wash-heading-rose text-[clamp(34px,4.6vw,56px)] text-[#141414]">
              Cerita komunitas
            </h2>
          </div>
          <p className="m-0 max-w-[46ch] text-[15px] leading-[1.55] text-[#4d4650] sm:text-[15.5px]">
            Suara, pengalaman, dan perjalanan menuju ruang yang lebih aman. Setiap
            cerita dibagikan atas izin dan nama dapat disamarkan.
          </p>
        </div>

        <div className="relative">
          {/* Lush ambient lavender & rose watercolor aura so the more-transparent story glass cards visibly refract color */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -inset-y-5 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_18%_28%,rgba(195,145,236,0.52),transparent_58%),radial-gradient(ellipse_at_54%_65%,rgba(242,168,214,0.48),transparent_60%),radial-gradient(ellipse_at_84%_25%,rgba(167,118,228,0.46),transparent_58%)] blur-2xl sm:-inset-x-6"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {COMMUNITY_STORIES.map((story) => (
              <StoryCard key={story.id} story={story} onOpen={onOpenStory} />
            ))}
          </div>
        </div>

        <p className="mt-4 text-[13px] text-[#4d4650]">
          Seluruh kisah dibagikan atas persetujuan narasumber dengan nama disamarkan
          demi keamanan dan privasi.
        </p>
      </section>
    </>
  );
}
