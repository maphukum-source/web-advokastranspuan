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

function downloadPocketCardPng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep plum editorial card surface
  ctx.fillStyle = '#1a1420';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft watercolor amethyst glow top-right
  const grad = ctx.createRadialGradient(920, 110, 20, 920, 110, 420);
  grad.addColorStop(0, 'rgba(195, 145, 236, 0.32)');
  grad.addColorStop(0.55, 'rgba(132, 64, 198, 0.14)');
  grad.addColorStop(1, 'rgba(26, 20, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top bar accent
  ctx.fillStyle = '#c391ec';
  ctx.fillRect(0, 0, canvas.width, 10);

  // Header kicker
  ctx.fillStyle = '#d6a8f2';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('KARTU SAKU HAK HUKUM · ADVOKASI TRANSPUAN & KELOMPOK TERTINDAS', 56, 72);

  // Main display headline
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('TAHU HAKMU SAAT DIPERIKSA APARAT', 56, 134);

  // Divider line
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 162);
  ctx.lineTo(1024, 162);
  ctx.stroke();

  // Wrap and draw 4 numbered rights
  const wrapText = (
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  };

  let yPos = 216;
  POCKET_CARD_RIGHTS.forEach((right, idx) => {
    ctx.fillStyle = '#c391ec';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`0${idx + 1}`, 56, yPos);

    ctx.fillStyle = '#f4eef6';
    ctx.font = '24px sans-serif';
    yPos = wrapText(right, 112, yPos, 900, 34) + 22;
  });

  // Emergency footer bar
  ctx.fillStyle = 'rgba(180, 35, 42, 0.24)';
  ctx.fillRect(56, 560, 968, 76);
  ctx.strokeStyle = 'rgba(241, 138, 143, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 560, 968, 76);

  ctx.fillStyle = '#ffd5d7';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(
    'DARURAT NASIONAL: 112   ·   HOTLINE & WA 24 JAM: 0821-3719-2562',
    82,
    606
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
          <div className="liquid-glass-dark mt-10 grid grid-cols-1 items-center gap-8 rounded-2xl p-6 text-white sm:p-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="font-mono-label text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#e1bdfb]">
                KARTU SAKU DIGITAL · SIAP SIMPAN DI PONSEL
              </div>
              <h3 className="font-display mb-0 mt-2 text-[clamp(30px,3.2vw,42px)] leading-[0.98] text-white">
                Simpan kartu hak hukum Anda untuk kondisi darurat
              </h3>
              <p className="mb-5 mt-3 max-w-[44ch] text-[15px] leading-[1.6] text-[#e2d9ea]">
                Unduh kartu saku beresolusi tinggi ke galeri ponsel agar hak dasar
                saat diperiksa aparat dan nomor darurat tetap bisa dibaca meski
                tanpa sinyal internet.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className="liquid-btn-lav font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414]"
                >
                  <span className="relative z-10">Unduh Kartu Saku (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyRights()}
                  className="inline-flex min-h-[46px] cursor-pointer items-center whitespace-nowrap rounded-full border border-white/35 bg-white/12 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/22"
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
            <div className="border-t border-white/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div className="mb-3 flex items-center justify-between gap-2">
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
                    className="flex items-start gap-3 py-2.5 text-[14px] leading-[1.55] text-[#f2ebf6]"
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
            <h2 className="font-display wash-heading wash-heading-rose text-[clamp(36px,4.6vw,56px)] text-[#141414]">
              Cerita komunitas
            </h2>
          </div>
          <p className="m-0 max-w-[46ch] text-[15.5px] leading-[1.55] text-[#4d4650]">
            Suara, pengalaman, dan perjalanan menuju ruang yang lebih aman. Setiap
            cerita dibagikan atas izin dan nama dapat disamarkan.
          </p>
        </div>

        <div className="relative">
          {/* Soft ambient lavender & rose watercolor aura so the frosted-glass story cards visibly refract color */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-5 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_18%_35%,rgba(195,145,236,0.42),transparent_58%),radial-gradient(ellipse_at_52%_70%,rgba(242,168,214,0.38),transparent_60%),radial-gradient(ellipse_at_84%_30%,rgba(167,118,228,0.36),transparent_58%)] blur-2xl"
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
