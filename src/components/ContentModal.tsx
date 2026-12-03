import React, { useEffect } from 'react';
import type { CommunityStory, EducationItem } from '../data/advocacyContent';
import type { HelpTopic } from '../utils/advocacy';
import {
  FairyDustCanvas,
  LAVENDER_FAIRY_COLORS,
  ModalButterflySwarm,
  emitLavenderBurst,
} from './WatercolorEffects';

export type ModalContent =
  | { kind: 'education'; item: EducationItem }
  | { kind: 'story'; story: CommunityStory };

interface ContentModalProps {
  content: ModalContent | null;
  onClose: () => void;
  onRequestHelp: (topic: HelpTopic) => void;
}

export function ContentModal({
  content,
  onClose,
  onRequestHelp,
}: ContentModalProps) {
  useEffect(() => {
    if (!content) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.dataset.modalOpen = 'true';

    // Luminous opening lavender fairy-dust burst when the story/content box opens
    const cx = window.innerWidth / 2;
    const cy = Math.min(window.innerHeight * 0.34, 300);
    emitLavenderBurst(cx, cy, 'intense');
    const t2 = window.setTimeout(() => {
      emitLavenderBurst(cx - 140, cy + 40, 'normal');
      emitLavenderBurst(cx + 140, cy + 40, 'normal');
    }, 180);

    return () => {
      window.clearTimeout(t2);
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.modalOpen;
    };
  }, [content]);

  if (!content) return null;

  const isStory = content.kind === 'story';

  const handleBoxClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    ev.stopPropagation();
    if (window.getSelection()?.toString()) return;
    emitLavenderBurst(ev.clientX, ev.clientY, 'intense');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1126]/30 p-3 backdrop-blur-[6px] sm:p-6"
      onClick={onClose}
    >
      {/* Lightweight lavender fairy-dust ambiance surrounding the opened box */}
      <FairyDustCanvas
        mode="ambient"
        layer="modal"
        active
        intense={isStory}
        colors={LAVENDER_FAIRY_COLORS}
        density={isStory ? 36 : 22}
        className="fixed inset-0 z-[50] h-full w-full"
      />

      {/* Calm single-loop small butterfly layer framing the outer edges behind the modal */}
      <ModalButterflySwarm intensity={isStory ? 'intense' : 'gentle'} />

      <div
        className="liquid-modal relative z-[54] max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl text-[#141414]"
        onClick={handleBoxClick}
      >

        {isStory && (
          <figure className="relative m-0">
            <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-[#ead6f8]">
              <img
                src={content.story.image}
                alt={content.story.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                style={{ objectPosition: content.story.imagePosition }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1a1420]/55 via-[#1a1420]/15 to-transparent"
                aria-hidden="true"
              />
            </div>
            <figcaption className="border-b border-white/70 bg-white/46 px-6 py-2.5 text-[12.5px] italic text-[#2a2033] sm:px-8">
              {content.story.imageCaption}
            </figcaption>
          </figure>
        )}

        <div className="relative z-10 p-6 sm:p-9">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="font-mono-label flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-[0.04em] text-[#7a3fb8]">
              {content.kind === 'education' ? (
                <>
                  <span>Edukasi</span>
                  <span aria-hidden="true">·</span>
                  <span>{content.item.readingTime}</span>
                </>
              ) : (
                <>
                  <span>{content.story.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{content.story.readingTime}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-normal normal-case tracking-normal text-[#4d4650]">
                    {content.story.authorNote}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                onClose();
              }}
              aria-label="Tutup jendela bacaan"
              className="liquid-btn-clear grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-lg text-[#141414]"
            >
              <span className="relative z-10">✕</span>
            </button>
          </div>

          <h2
            id="reader-modal-title"
            className="font-display mb-5 text-[clamp(32px,4.2vw,46px)] leading-[0.98] text-[#141414]"
          >
            {content.kind === 'education'
              ? content.item.title
              : `“${content.story.title}”`}
          </h2>

          {content.kind === 'education' ? (
            <div className="space-y-4 rounded-2xl border border-white/80 bg-white/54 p-5 text-[15.5px] leading-[1.7] text-[#18121f] shadow-[inset_0_1px_1px_rgba(255,255,255,0.88)] sm:p-6">
              {content.item.sections.map((sec) => (
                <div key={sec.heading}>
                  <h3 className="mb-1.5 text-base font-bold text-[#110c16]">
                    {sec.heading}
                  </h3>
                  <p className="m-0">{sec.body}</p>
                  {sec.bullets && (
                    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-[#2a2033]">
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {content.story.chapters.map((chapter) => (
                <section
                  key={chapter.subheading}
                  className="rounded-2xl border border-white/80 bg-white/52 p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.88)] sm:p-6"
                >
                  <h3 className="font-mono-label mb-3 text-xs font-bold uppercase tracking-[0.06em] text-[#6b2ea8]">
                    {chapter.subheading}
                  </h3>

                  <div className="max-w-[66ch] space-y-4 text-[16px] leading-[1.78] text-[#17111e]">
                    {chapter.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="m-0">
                        {p}
                      </p>
                    ))}
                  </div>

                  {chapter.illustration && (
                    <figure className="my-6 overflow-hidden rounded-xl border border-white/80 bg-white/48 shadow-[0_12px_32px_-20px_rgba(74,29,124,0.34)]">
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#efe2f8]/60">
                        <img
                          src={chapter.illustration.src}
                          alt={chapter.illustration.alt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                          style={{
                            objectPosition:
                              chapter.illustration.position ?? '50% 40%',
                          }}
                        />
                      </div>
                      <figcaption className="border-t border-white/70 bg-white/54 px-4 py-2.5 text-[13px] italic text-[#2a2033]">
                        {chapter.illustration.caption}
                      </figcaption>
                    </figure>
                  )}

                  {chapter.pullQuote && (
                    <blockquote className="my-5 rounded-xl border border-[#c391ec]/45 bg-white/56 px-5 py-4 text-[19px] font-medium italic leading-[1.55] text-[#431773]">
                      “{chapter.pullQuote}”
                    </blockquote>
                  )}
                </section>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/60 pt-5">
            <a
              href="#bantuan"
              onClick={(ev) => {
                ev.stopPropagation();
                onRequestHelp(
                  content.kind === 'education'
                    ? 'Edukasi hak & inklusi'
                    : 'Konseling psikososial'
                );
                onClose();
              }}
              className="liquid-btn-lav font-display inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414]"
            >
              <span className="relative z-10">Butuh pendampingan terkait topik ini?</span>
              <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </a>
            <button
              type="button"
              onClick={(ev) => {
                ev.stopPropagation();
                onClose();
              }}
              className="liquid-btn-clear inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-5 text-sm font-semibold text-[#141414]"
            >
              <span className="relative z-10">Tutup</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
