import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/advocacyContent';
import { MOSAIC_POEM_TILES } from '../data/galleryArtworks';
import {
  AUCTION_BENEFICIARY,
  type GalleryCategory,
} from '../utils/galleryAuction';
import { buildWhatsAppChatUrl } from '../utils/whatsapp';
import {
  AnimatedChars,
  FairyDustCanvas,
  emitLavenderBurst,
} from './WatercolorEffects';

interface AboutAndMosaicSectionProps {
  onOpenGallery: (opts: { tab: GalleryCategory; artworkId?: string }) => void;
}

export function AboutAndMosaicSection({
  onOpenGallery,
}: AboutAndMosaicSectionProps) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [copiedHotline, setCopiedHotline] = useState(false);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAboutVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setAboutVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleCopyHotline = async () => {
    try {
      await navigator.clipboard.writeText('0821-3719-2562');
      setCopiedHotline(true);
      window.setTimeout(() => setCopiedHotline(false), 2600);
    } catch {
      setCopiedHotline(true);
      window.setTimeout(() => setCopiedHotline(false), 2600);
    }
  };

  const handleTileOpen = (
    tab: GalleryCategory,
    artworkId: string | undefined,
    ev: React.MouseEvent<HTMLButtonElement>
  ) => {
    emitLavenderBurst(ev.clientX, ev.clientY, 'intense');
    onOpenGallery({ tab, artworkId });
  };

  return (
    <>
      {/* Tentang Kami */}
      <section
        id="tentang"
        className="relative mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="relative z-10 grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-[0.42fr_1.25fr_1fr]">
          <div className="font-mono-label text-[#141414] md:col-span-2 lg:col-span-1">
            TENTANG KAMI
            <span className="mt-2.5 block h-[2px] w-9 bg-current" aria-hidden="true" />
          </div>

          <div className={`relative ${aboutVisible ? 'suara-wave-go' : ''}`}>
            <FairyDustCanvas
              className="absolute -left-[20%] -top-[35%] z-[2] h-[170%] w-[140%]"
              colors={[
                '190,140,240',
                '210,170,250',
                '235,175,230',
                '170,120,225',
                '200,150,245',
              ]}
              density={22}
            />
            <h2
              ref={titleRef}
              className="font-display relative z-10 text-[clamp(44px,5.6vw,74px)] italic leading-[0.94] text-[#141414]"
              aria-label="Suara, dukungan, dan keadilan."
            >
              <span className="suara-line suara-line-1">
                <AnimatedChars text="Suara," baseDelay={0.05} stepDelay={0.055} seed={41} />
              </span>
              <br />
              <span className="suara-line suara-line-2">
                <AnimatedChars
                  text="dukungan,"
                  baseDelay={0.36}
                  stepDelay={0.055}
                  seed={42}
                />
              </span>
              <br />
              <span className="suara-line suara-line-3">
                <AnimatedChars
                  text="dan keadilan."
                  baseDelay={0.82}
                  stepDelay={0.055}
                  seed={43}
                />
              </span>
            </h2>
          </div>

          <div className="border-[#141414] text-[17.5px] leading-[1.45] text-[#141414] md:border-l-[1.5px] md:pl-8 lg:pl-12 lg:pr-20">
            <p className="mb-4 mt-0">
              Layanan bantuan hukum dan pendampingan psikologis bagi siapa pun yang
              mengalami kekerasan, diskriminasi, atau masalah hukum, dengan fokus
              pada transpuan dan kelompok rentan lainnya.
            </p>
            <p className="liquid-glass mb-5 rounded-2xl px-4 py-3.5 text-[14.5px] leading-[1.55] text-[#2d2436]">
              Berlandaskan hak setiap orang atas pengakuan, perlindungan, dan
              perlakuan yang sama di hadapan hukum (UUD 1945 Pasal 28D ayat 1).
              Seluruh konseling bersifat rahasia dan ditangani tenaga terlatih.
            </p>
            <a
              href="#faq"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold uppercase tracking-[0.02em] text-[#141414] transition-colors hover:text-[#7a3fb8]"
            >
              Kenali lebih lanjut
              <svg className="h-4 w-4" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </a>
          </div>
        </div>

        {/* Side watercolor brush accent (desktop) */}
        <div
          className="kuas-mask pointer-events-none absolute -right-4 top-1/2 hidden w-[clamp(100px,10vw,136px)] -translate-y-1/2 overflow-hidden lg:block"
          aria-hidden="true"
        >
          <img
            src={ASSETS.watercolorWash}
            alt=""
            referrerPolicy="no-referrer"
            className="h-52 w-full scale-[1.85] object-cover object-center mix-blend-multiply opacity-80"
          />
        </div>
      </section>

      {/* Editorial Mosaic — Interactive Galeri Karya Transpuan & Lelang Amal */}
      <div
        id="galeri-karya"
        className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8"
      >
        {/* Soft pastel watercolor refraction aura behind the crystal mosaic tiles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -inset-y-4 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_24%_30%,rgba(195,145,236,0.44),transparent_56%),radial-gradient(ellipse_at_68%_24%,rgba(242,168,214,0.42),transparent_58%),radial-gradient(ellipse_at_78%_80%,rgba(148,96,214,0.34),transparent_58%)] blur-2xl"
        />
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[0.68fr_1fr]">
          {/* Portal 1: Galeri Lukisan Karya Para J.E.L.I.T.A (Hugging Hands Painting) */}
          <button
            type="button"
            onClick={(ev) => handleTileOpen('lukisan', undefined, ev)}
            aria-label="Buka Galeri Lukisan Karya Para J.E.L.I.T.A dan Lelang Amal Yayasan Transpuan Yogyakarta"
            className="group relative min-h-[280px] w-full cursor-pointer overflow-hidden rounded-2xl border-[1.5px] border-white/85 bg-[#ead6f8] p-0 text-left shadow-[0_22px_50px_-20px_rgba(62,22,114,0.36),inset_0_1.5px_1px_rgba(255,255,255,0.9)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3fb8] lg:min-h-[340px]"
          >
            <img
              src={ASSETS.mosaicHands}
              alt="Lukisan cat air tangan-tangan yang saling merangkul erat karya perupa J.E.L.I.T.A"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120d18]/94 via-[#120d18]/66 to-transparent px-5 pb-5 pt-16 text-white backdrop-blur-[1.5px]">
              <div className="font-mono-label text-[10.5px] font-semibold tracking-[0.07em] text-[#ecd2ff]">
                GALERI LUKISAN · LELANG AMAL
              </div>
              <div className="font-display mt-1 text-[clamp(22px,2.2vw,30px)] leading-[1.0] text-white group-hover:underline group-hover:decoration-2">
                Karya Para J.E.L.I.T.A ↗
              </div>
              <p className="mt-1.5 mb-0 text-[12.5px] leading-snug text-[#efe7f5]">
                Hasil donasi lelang untuk {AUCTION_BENEFICIARY}
              </p>
            </div>
          </button>

          <div className="flex flex-col gap-3.5">
            <div className="grid min-h-[164px] grid-cols-1 gap-3.5 sm:grid-cols-[1.22fr_1.32fr_1.48fr]">
              <a
                href="#edukasi"
                className="liquid-tile-lav group flex items-center rounded-2xl px-5 py-5 text-[#141414] transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="font-display text-[clamp(22px,2.15vw,30px)] leading-[0.98] group-hover:underline group-hover:decoration-[3px]">
                  Edukasi
                  <br />
                  <span className="whitespace-nowrap">&amp; artikel ↗</span>
                </span>
              </a>
              <a
                href="#cerita"
                className="liquid-tile-rose group flex items-center rounded-2xl px-5 py-5 text-[#141414] transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="font-display text-[clamp(22px,2.15vw,30px)] leading-[0.98] group-hover:underline group-hover:decoration-[3px]">
                  Cerita
                  <br />
                  <span className="whitespace-nowrap">komunitas ↗</span>
                </span>
              </a>

              {/* Portal 2: Seni Abstrak & Puisi (Tile 1 — Senja) */}
              <button
                type="button"
                onClick={(ev) =>
                  handleTileOpen(
                    'abstrak-puisi',
                    MOSAIC_POEM_TILES.senja.artworkId,
                    ev
                  )
                }
                aria-label="Buka Galeri Seni Abstrak dan Puisi: Senja yang Tidak Pernah Padam untuk lelang amal"
                className="group relative min-h-[164px] w-full cursor-pointer overflow-hidden rounded-2xl border-[1.5px] border-white/85 bg-[#d9aef2] p-0 text-left shadow-[0_20px_44px_-18px_rgba(62,22,114,0.34),inset_0_1.5px_1px_rgba(255,255,255,0.88)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3fb8]"
              >
                <img
                  src={MOSAIC_POEM_TILES.senja.image}
                  alt={MOSAIC_POEM_TILES.senja.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.42] object-cover object-center transition-transform duration-500 group-hover:scale-[1.48]"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#160e20]/90 via-[#160e20]/52 to-[#160e20]/30 p-4 text-white backdrop-blur-[1px]">
                  <span className="font-mono-label text-[9.5px] font-semibold tracking-[0.06em] text-[#f2dbff]">
                    {MOSAIC_POEM_TILES.senja.kicker}
                  </span>
                  <div>
                    <p className="m-0 font-serif text-[13.5px] italic leading-[1.38] text-white">
                      {MOSAIC_POEM_TILES.senja.lines[0]}
                      <br />
                      {MOSAIC_POEM_TILES.senja.lines[1]}
                    </p>
                    <span className="mt-1.5 inline-block text-[11px] font-bold uppercase tracking-[0.04em] text-[#ecd2ff] group-hover:underline">
                      {MOSAIC_POEM_TILES.senja.ctaLabel}
                    </span>
                  </div>
                </div>
              </button>
            </div>

            <div className="grid min-h-[168px] grid-cols-1 gap-3.5 sm:grid-cols-[1.38fr_1fr]">
              {/* Portal 3: Seni Abstrak & Puisi (Tile 2 — Akar & Ruang Pulang) */}
              <button
                type="button"
                onClick={(ev) =>
                  handleTileOpen(
                    'abstrak-puisi',
                    MOSAIC_POEM_TILES.akar.artworkId,
                    ev
                  )
                }
                aria-label="Buka Galeri Seni Abstrak dan Puisi: Akar, Cahaya, dan Ruang Pulang untuk lelang amal"
                className="group relative min-h-[168px] w-full cursor-pointer overflow-hidden rounded-2xl border-[1.5px] border-white/85 bg-[#4d2678] p-0 text-left shadow-[0_20px_44px_-18px_rgba(62,22,114,0.34),inset_0_1.5px_1px_rgba(255,255,255,0.88)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3fb8]"
              >
                <img
                  src={MOSAIC_POEM_TILES.akar.image}
                  alt={MOSAIC_POEM_TILES.akar.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[1.34] object-cover object-center transition-transform duration-500 group-hover:scale-[1.4]"
                />
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-r from-[#140b20]/88 via-[#140b20]/56 to-[#140b20]/28 p-5 text-white backdrop-blur-[1px]">
                  <span className="font-mono-label text-[10px] font-semibold tracking-[0.07em] text-[#ecd2ff]">
                    {MOSAIC_POEM_TILES.akar.kicker}
                  </span>
                  <div className="max-w-[38ch]">
                    <p className="m-0 font-serif text-[15px] italic leading-[1.45] text-white">
                      {MOSAIC_POEM_TILES.akar.lines[0]}
                      <br />
                      {MOSAIC_POEM_TILES.akar.lines[1]}
                    </p>
                    <span className="mt-2 inline-block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#ecd2ff] group-hover:underline">
                      {MOSAIC_POEM_TILES.akar.ctaLabel}
                    </span>
                  </div>
                </div>
              </button>

              <a
                href="#kegiatan"
                className="liquid-glass-dark group flex items-center rounded-2xl px-5 py-5 text-white transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="font-display text-[clamp(22px,2.15vw,30px)] leading-[0.98] group-hover:underline group-hover:decoration-[3px]">
                  Penyuluhan
                  <br />
                  <span className="whitespace-nowrap">&amp; pemulihan ↗</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Quiet Curatorial Caption beneath the Mosaic */}
        <p className="mt-3 mb-0 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#3a3140]">
          <span>
            Klik kotak lukisan atau seni abstrak berpuisi di atas untuk membuka{' '}
            <strong className="font-semibold text-[#141414]">
              Galeri Karya Para J.E.L.I.T.A
            </strong>
            .
          </span>
          <span className="font-medium text-[#6b2ea8]">
            100% hasil lelang didonasikan ke {AUCTION_BENEFICIARY}
          </span>
        </p>
      </div>

      {/* Emergency SOS Banner — Smoked Obsidian-Ruby Liquid Glass */}
      <div className="mx-auto mt-8 max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="liquid-sos-glass grid grid-cols-1 items-center rounded-2xl text-[#f7f2fa] md:grid-cols-[0.95fr_1.85fr]">
          <div className="relative px-7 py-6">
            <div className="font-mono-label mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-[#ff8f99]">
              <span
                className="sos-dot-blink inline-block h-2.5 w-2.5 rounded-full bg-[#ff3850]"
                aria-hidden="true"
              />
              DARURAT · SIAGA 24 JAM / 7 HARI
            </div>
            <h2 className="font-display relative z-10 border-b border-white/15 pb-5 text-[clamp(30px,3.4vw,44px)] leading-[0.95] text-white md:border-b-0 md:border-r md:border-white/20 md:pb-1 md:pr-6">
              Butuh bantuan mendesak?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 px-7 pb-6 pt-2 md:py-6">
            <div className="relative h-[52px] w-[56px] shrink-0" aria-hidden="true">
              <span className="sos-ring pointer-events-none absolute inset-0 rounded-md border-2 border-[#ff3850]/80 bg-[#ff2e47]/20" />
              <span className="sos-ring-delayed pointer-events-none absolute inset-0 rounded-md border border-[#ff6b7d]/70" />
              <div
                data-testid="sos-phone-beacon"
                className="sos-beacon relative z-10 grid h-full w-full place-items-center overflow-hidden rounded-md bg-[#d93848] text-white"
              >
                <span className="pointer-events-none absolute inset-x-1 top-1 h-2 rounded-full bg-white/30 blur-[1px]" />
                <svg className="sos-phone-icon h-[23px] w-[23px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]" viewBox="0 0 24 24">
                  <path
                    d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </div>
            <div className="min-w-[210px] flex-1">
              <p className="m-0 text-base font-semibold leading-[1.35] text-white">
                Hubungi tim respons cepat kami kapan saja
              </p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#cfc6d4]">
                <span>
                  Hotline &amp; WA:{' '}
                  <span className="font-mono-label text-[15px] font-bold text-[#e5c2ff]">
                    0821-3719-2562
                  </span>
                </span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>
                  Darurat nyawa:{' '}
                  <span className="font-mono-label text-[15px] font-bold text-[#ff8f99]">
                    112
                  </span>
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyHotline}
                className="liquid-btn-dark inline-flex min-h-[46px] cursor-pointer items-center rounded-full px-4 text-xs font-bold tracking-[0.02em] text-white"
              >
                <span className="relative z-10">
                  {copiedHotline ? 'Nomor disalin' : 'Salin nomor'}
                </span>
              </button>
              <a
                href={buildWhatsAppChatUrl(
                  'Halo Posko Darurat, saya membutuhkan bantuan mendesak segera.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat WhatsApp darurat 0821-3719-2562"
                className="btn-3d-glass-wa inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white no-underline"
              >
                <span className="relative z-10">Chat WA</span>
                <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                  <use href="#arr" />
                </svg>
              </a>
              <a
                href="tel:+6282137192562"
                aria-label="Telepon hotline darurat 0821-3719-2562"
                className="btn-3d-glass-lavender font-display inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full px-5 text-[16px] tracking-[0.03em] text-[#240b3d] no-underline"
              >
                <span className="relative z-10">Hubungi</span>
                <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                  <use href="#arr" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
