import { useEffect, useMemo, useRef, useState } from 'react';
import { EDU_ARTICLES, EDU_VIDEOS } from '../data/eduMediaContent';
import {
  filterEduArticles,
  type EduArticle,
  type EduArticleCategory,
} from '../utils/eduMedia';
import { EducationalVideoPlayer } from './EducationalVideoPlayer';
import { emitLavenderBurst } from './WatercolorEffects';

export type ArticleVideoTab = 'video' | 'artikel';

interface ArticleVideoHubModalProps {
  open: boolean;
  initialTab?: ArticleVideoTab;
  onClose: () => void;
  onAskInChat: (prompt: string) => void;
  onRequestHelp: (topic: string) => void;
}

const ARTICLE_CATEGORIES: { id: EduArticleCategory; label: string }[] = [
  { id: 'semua', label: 'Semua Artikel' },
  { id: 'dasar-inklusi', label: 'Dasar & Inklusi' },
  { id: 'hak-hukum', label: 'Hak & Hukum' },
  { id: 'kesehatan-mental', label: 'Kesehatan Mental' },
  { id: 'sekutu-keluarga', label: 'Sekutu & Keluarga' },
];

export function ArticleVideoHubModal({
  open,
  initialTab = 'video',
  onClose,
  onAskInChat,
  onRequestHelp,
}: ArticleVideoHubModalProps) {
  const [activeTab, setActiveTab] = useState<ArticleVideoTab>(initialTab);
  const [selectedVideoId, setSelectedVideoId] = useState<string>(EDU_VIDEOS[0].id);
  const [articleCategory, setArticleCategory] =
    useState<EduArticleCategory>('semua');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setSelectedArticleId(null);
  }, [open, initialTab]);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [activeTab, selectedArticleId, selectedVideoId]);

  // Pause background page canvases and lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.dataset.modalOpen = 'true';
    return () => {
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.modalOpen;
    };
  }, [open]);

  const activeVideo = useMemo(
    () => EDU_VIDEOS.find((v) => v.id === selectedVideoId) ?? EDU_VIDEOS[0],
    [selectedVideoId]
  );

  const filteredArticles = useMemo(
    () => filterEduArticles(EDU_ARTICLES, articleCategory),
    [articleCategory]
  );

  const selectedArticle: EduArticle | null = useMemo(() => {
    if (!selectedArticleId) return null;
    return EDU_ARTICLES.find((a) => a.id === selectedArticleId) ?? null;
  }, [selectedArticleId]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edu-hub-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120d18]/48 p-2.5 backdrop-blur-[4px] sm:p-5"
      onClick={onClose}
    >
      <div
        className="liquid-modal relative z-[54] flex max-h-[92vh] w-full max-w-[1120px] flex-col overflow-hidden rounded-2xl text-[#141414]"
        onClick={(ev) => ev.stopPropagation()}
      >
        {/* Hub Top Header */}
        <div className="shrink-0 border-b border-white/60 bg-white/40 px-5 py-3.5 backdrop-blur-md sm:px-7 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono-label flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
                <span>EDUKASI &amp; INFORMASI</span>
                <span aria-hidden="true">·</span>
                <span>J.E.L.I.T.A</span>
              </div>
              <h2
                id="edu-hub-modal-title"
                className="font-display mt-0.5 text-[clamp(22px,2.8vw,32px)] leading-[1.02] text-[#141414]"
              >
                Artikel &amp; Video Edukasi Transpuan
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela artikel dan video"
              className="liquid-btn-clear grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-base font-bold text-[#141414]"
            >
              <span className="relative z-10">✕</span>
            </button>
          </div>

          {/* Main Hub Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Pilih video atau artikel edukasi"
              className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/45 p-1 backdrop-blur-md"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'video'}
                onClick={() => {
                  setActiveTab('video');
                  setSelectedArticleId(null);
                }}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                  activeTab === 'video'
                    ? 'liquid-btn-dark text-white'
                    : 'text-[#3c3344] hover:bg-white/60 hover:text-[#141414]'
                }`}
              >
                <span className="relative z-10">Video Edukasi ({EDU_VIDEOS.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'artikel'}
                onClick={() => setActiveTab('artikel')}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                  activeTab === 'artikel'
                    ? 'liquid-btn-dark text-white'
                    : 'text-[#3c3344] hover:bg-white/60 hover:text-[#141414]'
                }`}
              >
                <span className="relative z-10">Artikel Edukasi ({EDU_ARTICLES.length})</span>
              </button>
            </div>

            {activeTab === 'artikel' && selectedArticle ? (
              <button
                type="button"
                onClick={() => setSelectedArticleId(null)}
                className="liquid-btn-clear inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#141414]"
              >
                <span className="relative z-10" aria-hidden="true">←</span>
                <span className="relative z-10">Kembali ke daftar artikel</span>
              </button>
            ) : (
              <p className="m-0 hidden text-[13px] text-[#3d3444] lg:block">
                Video singkat berilustrasi cat air &amp; artikel hak, hukum, dan kesehatan mental transpuan.
              </p>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7 sm:py-5"
        >
          {activeTab === 'video' ? (
            <div className="mx-auto max-w-[840px] space-y-5">
              {/* Active Video Heading */}
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-mono-label text-[11px] font-semibold tracking-[0.05em] text-[#7a3fb8]">
                    {activeVideo.topicLabel} · DURASI {activeVideo.durationLabel}
                  </div>
                  <h3 className="font-display mt-1 text-[clamp(22px,2.5vw,30px)] leading-[1.08] text-[#141414]">
                    {activeVideo.title}
                  </h3>
                  <p className="mt-1 mb-0 max-w-[70ch] text-sm leading-relaxed text-[#4d4650]">
                    {activeVideo.tagline}
                  </p>
                </div>
              </div>

              {/* Playable Illustrated Short Educational Video */}
              <EducationalVideoPlayer video={activeVideo} />

              {/* Selectable Video Playlist + Quick Bridge to Articles */}
              <div className="border-t border-[#e5d9ec] pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-mono-label m-0 text-[11px] font-semibold tracking-[0.06em] text-[#5c5362]">
                    PILIHAN VIDEO EDUKASI SINGKAT
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('artikel')}
                    className="cursor-pointer whitespace-nowrap text-xs font-bold uppercase tracking-[0.04em] text-[#7a3fb8] hover:underline"
                  >
                    Lanjut baca {EDU_ARTICLES.length} artikel edukasi ↗
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {EDU_VIDEOS.map((vid) => {
                    const isSelected = vid.id === activeVideo.id;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => setSelectedVideoId(vid.id)}
                        className={`group flex cursor-pointer items-center gap-3.5 rounded-lg border p-3 text-left transition-colors ${
                          isSelected
                            ? 'border-[#7a3fb8] bg-[#f5e9fd]'
                            : 'border-[#e3d7ea] bg-white hover:border-[#b785df] hover:bg-[#faf4fc]'
                        }`}
                      >
                        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded bg-[#20152b] sm:w-32">
                          <img
                            src={vid.scenes[0].image}
                            alt={vid.scenes[0].imageAlt}
                            referrerPolicy="no-referrer"
                            className="h-full w-full scale-110 object-cover"
                          />
                          <span className="absolute right-1.5 bottom-1.5 rounded bg-[#140d1d]/85 px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-white">
                            {vid.durationLabel}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-semibold text-[#7a3fb8]">
                            {isSelected ? 'Sedang dipilih' : vid.topicLabel}
                          </div>
                          <div className="mt-0.5 text-sm font-bold leading-snug text-[#141414]">
                            {vid.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : !selectedArticle ? (
            /* ARTICLES DIRECTORY VIEW */
            <div className="space-y-5">
              {/* Category Filter Strip */}
              <div className="flex flex-wrap items-center gap-1.5">
                {ARTICLE_CATEGORIES.map((cat) => {
                  const active = articleCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setArticleCategory(cat.id)}
                      className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-all ${
                        active
                          ? 'liquid-btn-dark text-white'
                          : 'liquid-btn-clear text-[#2d2433]'
                      }`}
                    >
                      <span className="relative z-10">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredArticles.map((article) => {
                  const imgFailed = failedImages[article.id];
                  return (
                    <article
                      key={article.id}
                      className="liquid-glass liquid-glass-hover group flex flex-col overflow-hidden rounded-2xl"
                    >
                      <button
                        type="button"
                        onClick={(ev) => {
                          emitLavenderBurst(ev.clientX, ev.clientY, 'normal');
                          setSelectedArticleId(article.id);
                        }}
                        aria-label={`Baca artikel: ${article.title}`}
                        className="flex flex-1 cursor-pointer flex-col text-left"
                      >
                        <div className="aspect-[16/9] w-full overflow-hidden bg-[#efe4f5]">
                          {!imgFailed ? (
                            <img
                              src={article.image}
                              alt={article.imageAlt}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [article.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#ead5f8] to-[#f7ebf9] p-6 text-center">
                              <span className="font-display text-lg text-[#141414]">
                                {article.title}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#6a5c74]">
                            <span className="font-mono-label font-semibold text-[#7a3fb8]">
                              {article.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{article.readingTime}</span>
                            <span aria-hidden="true">·</span>
                            <span>{article.publishedDate}</span>
                          </div>

                          <h3 className="mt-2 text-[19px] font-bold leading-[1.3] text-[#141414] group-hover:text-[#6b2ea8]">
                            {article.title}
                          </h3>
                          <p className="mt-2 mb-0 flex-1 text-[14.5px] leading-[1.6] text-[#4d4650]">
                            {article.summary}
                          </p>

                          <div className="mt-4 flex items-center justify-between border-t border-[#efe7f3] pt-3.5 text-xs">
                            <span className="text-[#6a5c74]">{article.author}</span>
                            <span className="font-bold uppercase tracking-[0.04em] text-[#7a3fb8] group-hover:underline">
                              Baca artikel lengkap ↗
                            </span>
                          </div>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            /* FULL EDITORIAL ARTICLE READER VIEW */
            <article className="mx-auto max-w-[760px] space-y-6">
              <header>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6a5c74]">
                  <span className="font-mono-label font-semibold text-[#7a3fb8]">
                    {selectedArticle.categoryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.readingTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.publishedDate}</span>
                </div>
                <h3 className="font-display mt-2 text-[clamp(26px,3.2vw,38px)] leading-[1.06] text-[#141414]">
                  {selectedArticle.title}
                </h3>
                <p className="mt-2.5 text-[16px] leading-[1.65] text-[#4d4650]">
                  {selectedArticle.summary}
                </p>
              </header>

              <figure className="m-0 overflow-hidden rounded-lg border border-[#e3d7ea] bg-[#f4edf7] p-2.5">
                <img
                  src={selectedArticle.image}
                  alt={selectedArticle.imageAlt}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full rounded object-cover"
                />
                <figcaption className="mt-2 px-1 text-xs italic text-[#5b5063]">
                  {selectedArticle.imageCaption}
                </figcaption>
              </figure>

              {/* Key Takeaways Box */}
              <div className="border-y border-[#dfd1e8] bg-[#faf4fc] px-5 py-4">
                <div className="font-mono-label text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
                  RINGKASAN POIN PENTING
                </div>
                <ul className="mt-2.5 mb-0 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#28212e]">
                  {selectedArticle.keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              {/* Structured Long-Form Sections */}
              <div className="space-y-6 text-[16px] leading-[1.78] text-[#241e29]">
                {selectedArticle.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-3">
                    <h4 className="m-0 text-[20px] font-bold leading-snug text-[#141414]">
                      {sec.heading}
                    </h4>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx} className="m-0">
                        {p}
                      </p>
                    ))}
                    {sec.bullets && (
                      <ul className="m-0 list-disc space-y-2 pl-5 text-[15.5px] leading-[1.68] text-[#2d2633]">
                        {sec.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {/* Action Footer: Chat Handoff + Help Form + Other Articles */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/60 pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onAskInChat(selectedArticle.suggestedChatPrompt);
                    }}
                    className="liquid-btn-lav font-display inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] tracking-[0.03em] text-[#141414]"
                  >
                    <span className="relative z-10">Tanya topik ini di Chat</span>
                    <span className="relative z-10" aria-hidden="true">↗</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRequestHelp('Edukasi hak & inklusi');
                      onClose();
                      document
                        .getElementById('bantuan')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="liquid-btn-clear inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#141414]"
                  >
                    <span className="relative z-10">Ajukan pendampingan</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedArticleId(null)}
                  className="liquid-btn-clear inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#141414]"
                >
                  <span className="relative z-10">← Daftar artikel lain</span>
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
