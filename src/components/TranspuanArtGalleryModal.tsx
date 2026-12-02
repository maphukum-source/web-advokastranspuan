import React, { useEffect, useMemo, useState } from 'react';
import {
  GALLERY_ARTWORKS,
  type GalleryArtwork,
} from '../data/galleryArtworks';
import {
  AUCTION_BENEFICIARY,
  buildAuctionDonationSummary,
  calculateTotalAuctionRaised,
  createBidRecord,
  formatRupiah,
  getCurrentHighestBid,
  getMinimumNextBid,
  validateBidInput,
  type BidRecord,
  type GalleryCategory,
} from '../utils/galleryAuction';
import { emitLavenderBurst } from './WatercolorEffects';

export type GalleryTab = 'semua' | GalleryCategory;

interface TranspuanArtGalleryModalProps {
  open: boolean;
  initialTab: GalleryTab;
  initialArtworkId?: string;
  extraBidsByArtwork: Record<string, BidRecord[]>;
  onPlaceBid: (artworkId: string, record: BidRecord) => void;
  onClose: () => void;
  onConfirmDonationInForm: (summaryText: string) => void;
}

export function TranspuanArtGalleryModal({
  open,
  initialTab,
  initialArtworkId,
  extraBidsByArtwork,
  onPlaceBid,
  onClose,
  onConfirmDonationInForm,
}: TranspuanArtGalleryModalProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>(initialTab);
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(
    initialArtworkId ?? null
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Auction form state for currently selected artwork
  const [bidAmountInput, setBidAmountInput] = useState<string>('');
  const [bidderName, setBidderName] = useState<string>('');
  const [bidderContact, setBidderContact] = useState<string>('');
  const [bidNote, setBidNote] = useState<string>('');
  const [bidError, setBidError] = useState<string>('');
  const [confirmedRecord, setConfirmedRecord] = useState<BidRecord | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Sync tab & initial selected artwork whenever modal opens with new launch parameters
  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setSelectedArtworkId(initialArtworkId ?? null);
    setBidError('');
    setConfirmedRecord(null);
    setCopiedSummary(false);
  }, [open, initialTab, initialArtworkId]);

  // Lock body scroll and pause background page canvases while gallery modal is open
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

  const baseBidsMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const art of GALLERY_ARTWORKS) {
      map[art.id] = art.currentBid;
    }
    return map;
  }, []);

  const totalAuctionRaised = useMemo(
    () => calculateTotalAuctionRaised(baseBidsMap, extraBidsByArtwork),
    [baseBidsMap, extraBidsByArtwork]
  );

  const filteredArtworks = useMemo(() => {
    if (activeTab === 'semua') return GALLERY_ARTWORKS;
    return GALLERY_ARTWORKS.filter((art) => art.category === activeTab);
  }, [activeTab]);

  const selectedArtwork: GalleryArtwork | null = useMemo(() => {
    if (!selectedArtworkId) return null;
    return GALLERY_ARTWORKS.find((art) => art.id === selectedArtworkId) ?? null;
  }, [selectedArtworkId]);

  const selectedExtraBids = selectedArtwork
    ? extraBidsByArtwork[selectedArtwork.id] ?? []
    : [];
  const selectedCurrentBid = selectedArtwork
    ? getCurrentHighestBid(selectedArtwork.currentBid, selectedExtraBids)
    : 0;
  const selectedMinNextBid = selectedArtwork
    ? getMinimumNextBid(selectedCurrentBid, selectedArtwork.minIncrement)
    : 0;

  // Keep bid input synced to minimum next bid whenever switching artwork or after a bid lands
  useEffect(() => {
    if (!selectedArtwork) return;
    setBidAmountInput(String(selectedMinNextBid));
    setBidError('');
  }, [selectedArtwork, selectedMinNextBid]);

  if (!open) return null;

  const paintingCount = GALLERY_ARTWORKS.filter((a) => a.category === 'lukisan').length;
  const abstractCount = GALLERY_ARTWORKS.filter(
    (a) => a.category === 'abstrak-puisi'
  ).length;

  const handleOpenArtwork = (
    artwork: GalleryArtwork,
    ev?: React.MouseEvent<HTMLElement>
  ) => {
    if (ev) {
      emitLavenderBurst(ev.clientX, ev.clientY, 'normal');
    }
    setSelectedArtworkId(artwork.id);
    setConfirmedRecord(null);
    setBidError('');
    setCopiedSummary(false);
  };

  const handleQuickIncrement = (delta: number) => {
    if (!selectedArtwork) return;
    const base = Math.max(selectedCurrentBid, Number(bidAmountInput) || selectedCurrentBid);
    const nextVal =
      base === selectedCurrentBid
        ? selectedCurrentBid + delta
        : base + delta;
    setBidAmountInput(String(nextVal));
    setBidError('');
  };

  const handleSubmitBid = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!selectedArtwork) return;

    const numericAmount = Number(bidAmountInput.replace(/[^\d]/g, ''));
    const validation = validateBidInput(
      {
        bidderName,
        contact: bidderContact,
        amount: numericAmount,
        note: bidNote,
      },
      selectedCurrentBid,
      selectedArtwork.minIncrement
    );

    if (!validation.ok) {
      setBidError(validation.error || 'Periksa kembali data penawaran Anda.');
      return;
    }

    const record = createBidRecord(selectedArtwork.lotCode, {
      bidderName,
      contact: bidderContact,
      amount: numericAmount,
      note: bidNote,
    });

    onPlaceBid(selectedArtwork.id, record);
    setConfirmedRecord(record);
    setBidError('');
    setBidNote('');
    setCopiedSummary(false);

    emitLavenderBurst(window.innerWidth * 0.65, window.innerHeight * 0.42, 'intense');
  };

  const handleCopyDonationSummary = async () => {
    if (!selectedArtwork || !confirmedRecord) return;
    const summary = buildAuctionDonationSummary(
      selectedArtwork.lotCode,
      selectedArtwork.title,
      selectedArtwork.artist,
      confirmedRecord
    );
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2600);
    } catch {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2600);
    }
  };

  const allBidsForSelected = selectedArtwork
    ? [...selectedExtraBids, ...selectedArtwork.initialBids]
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120d18]/48 p-2.5 backdrop-blur-[4px] sm:p-5"
      onClick={onClose}
    >
      <div
        className="liquid-modal relative z-[54] flex max-h-[92vh] w-full max-w-[1140px] flex-col overflow-hidden rounded-2xl text-[#141414]"
        onClick={(ev) => ev.stopPropagation()}
      >
        {/* Curatorial Exhibition Top Header */}
        <div className="shrink-0 border-b border-white/60 bg-white/40 px-5 py-4 backdrop-blur-md sm:px-7 sm:py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono-label flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
                <span>GALERI LUKISAN, ABSTRAK &amp; PUISI</span>
                <span aria-hidden="true">·</span>
                <span>LELANG AMAL TERBUKA</span>
              </div>
              <h2
                id="gallery-modal-title"
                className="font-display mt-1 text-[clamp(24px,3.2vw,36px)] leading-[1.02] text-[#141414]"
              >
                Karya Para J.E.L.I.T.A
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-[11px] font-medium text-[#5c5362]">
                  Total penawaran terkumpul
                </div>
                <div className="font-mono text-[18px] font-bold tabular-nums text-[#7a3fb8]">
                  {formatRupiah(totalAuctionRaised)}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup galeri karya"
                className="liquid-btn-clear grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-base font-bold text-[#141414]"
              >
                <span className="relative z-10">✕</span>
              </button>
            </div>
          </div>

          {/* J.E.L.I.T.A Acronym Explanation & Beneficiary Transparency Strip */}
          <div className="mt-3 space-y-1.5 border-t border-white/55 pt-3 text-[13px] text-[#3a3340]">
            <p className="m-0 leading-relaxed">
              <strong className="font-semibold text-[#6b2ea8]">J.E.L.I.T.A</strong>{' '}
              adalah singkatan dari{' '}
              <strong className="font-semibold text-[#141414]">
                Jendela Edukasi &amp; Layanan Inklusif Transpuan Aman
              </strong>
              —ruang kreatif dan advokasi yang mewadahi karya seni, puisi, serta
              kemandirian komunitas.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="m-0 leading-snug">
                <strong className="font-semibold text-[#141414]">
                  100% hasil lelang &amp; donasi
                </strong>{' '}
                disumbangkan untuk{' '}
                <strong className="font-semibold text-[#6b2ea8]">
                  {AUCTION_BENEFICIARY}
                </strong>{' '}
                guna mendukung rumah aman, layanan kesehatan, dan pemberdayaan komunitas.
              </p>
              <div className="font-mono text-[12px] font-bold tabular-nums text-[#7a3fb8] sm:hidden">
                Terkumpul: {formatRupiah(totalAuctionRaised)}
              </div>
            </div>
          </div>

          {/* Interactive Collection Filter Tabs */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Kategori galeri karya transpuan"
              className="liquid-glass inline-flex flex-wrap items-center gap-1 rounded-full p-1"
            >
              {(
                [
                  { id: 'lukisan', label: `Koleksi Lukisan (${paintingCount})` },
                  {
                    id: 'abstrak-puisi',
                    label: `Seni Abstrak & Puisi (${abstractCount})`,
                  },
                  { id: 'semua', label: `Semua Karya (${GALLERY_ARTWORKS.length})` },
                ] as const
              ).map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSelectedArtworkId(null);
                      setConfirmedRecord(null);
                      setBidError('');
                    }}
                    className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'liquid-btn-dark text-white'
                        : 'text-[#3c3344] hover:bg-white/60 hover:text-[#141414]'
                    }`}
                  >
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedArtwork && (
              <button
                type="button"
                onClick={() => {
                  setSelectedArtworkId(null);
                  setConfirmedRecord(null);
                  setBidError('');
                }}
                className="liquid-btn-clear inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#141414]"
              >
                <span className="relative z-10" aria-hidden="true">←</span>
                <span className="relative z-10">Kembali ke katalog</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Gallery Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          {!selectedArtwork ? (
            /* CATALOG GRID VIEW */
            <div>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <p className="m-0 text-sm text-[#4d4650]">
                  {activeTab === 'lukisan'
                    ? 'Karya lukisan pilihan para perupa J.E.L.I.T.A di Yogyakarta. Klik karya untuk melihat detail museum dan mengajukan penawaran lelang.'
                    : activeTab === 'abstrak-puisi'
                      ? 'Perpaduan lukisan abstrak cat air dan puisi asli para perupa J.E.L.I.T.A. Klik karya untuk membaca puisi lengkap dan berpartisipasi dalam lelang amal.'
                      : 'Menampilkan seluruh koleksi lukisan dan karya abstrak berpuisi dari para perupa J.E.L.I.T.A yang sedang dilelang untuk Yayasan Transpuan Yogyakarta.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
                {filteredArtworks.map((artwork) => {
                  const extra = extraBidsByArtwork[artwork.id] ?? [];
                  const highest = getCurrentHighestBid(artwork.currentBid, extra);
                  const totalBidders = artwork.initialBids.length + extra.length;
                  const imgFailed = failedImages[artwork.id];

                  return (
                    <article
                      key={artwork.id}
                      className="liquid-glass liquid-glass-hover group flex flex-col overflow-hidden rounded-2xl"
                    >
                      <button
                        type="button"
                        onClick={(ev) => handleOpenArtwork(artwork, ev)}
                        aria-label={`Buka detail karya ${artwork.title} oleh ${artwork.artist}`}
                        className="flex flex-1 cursor-pointer flex-col text-left"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe4f5]">
                          {!imgFailed ? (
                            <img
                              src={artwork.image}
                              alt={artwork.imageAlt}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [artwork.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#e9d5f8] via-[#f7ebf9] to-[#d9bdf0] p-6 text-center">
                              <span className="font-mono-label text-xs text-[#6b2ea8]">
                                {artwork.lotCode} · {artwork.categoryLabel}
                              </span>
                              <span className="font-display mt-2 text-xl text-[#141414]">
                                {artwork.title}
                              </span>
                            </div>
                          )}

                          {/* Subtle poem preview band for abstract poetry artworks */}
                          {artwork.poem && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140d1d]/90 via-[#140d1d]/55 to-transparent px-4 pb-3.5 pt-10 text-white">
                              <p className="m-0 font-serif text-[13.5px] italic leading-snug text-[#f8f0fc]">
                                “{artwork.poem.excerpt[0]}
                                <br />
                                {artwork.poem.excerpt[1]}”
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#6a5c74]">
                            <span className="font-mono-label font-semibold text-[#7a3fb8]">
                              {artwork.lotCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{artwork.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{artwork.dimensions}</span>
                          </div>

                          <h3 className="font-display mt-1.5 text-[23px] leading-[1.08] text-[#141414] group-hover:text-[#6b2ea8]">
                            {artwork.title}
                          </h3>
                          <p className="mt-1 text-[13.5px] text-[#4d4650]">
                            Karya <strong className="font-semibold text-[#141414]">{artwork.artist}</strong> · {artwork.artistOrigin}
                          </p>

                          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[#efe7f3] pt-3.5">
                            <div>
                              <div className="text-[11px] uppercase tracking-[0.04em] text-[#6a5c74]">
                                Penawaran tertinggi ({totalBidders} penawar)
                              </div>
                              <div className="font-mono mt-0.5 text-[18px] font-bold tabular-nums text-[#141414]">
                                {formatRupiah(highest)}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold uppercase tracking-[0.04em] text-[#7a3fb8] group-hover:underline">
                              {artwork.poem ? 'Baca puisi & lelang' : 'Lihat & ikut lelang'} ↗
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
            /* MUSEUM ACCESSION DETAIL + POETRY + LIVE CHARITY AUCTION VIEW */
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[1.15fr_0.95fr]">
              {/* Left Column: Framed Artwork + Full Poem + Museum Accession Details */}
              <div className="space-y-6">
                <figure className="m-0 overflow-hidden rounded-lg border border-[#e3d7ea] bg-[#f4edf7] p-3 sm:p-4">
                  <div className="overflow-hidden rounded bg-white shadow-sm">
                    {!failedImages[selectedArtwork.id] ? (
                      <img
                        src={selectedArtwork.image}
                        alt={selectedArtwork.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [selectedArtwork.id]: true,
                          }))
                        }
                        className="max-h-[420px] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-[#e9d5f8] to-[#f7ebf9] p-8 text-center">
                        <span className="font-display text-2xl text-[#141414]">
                          {selectedArtwork.title}
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs italic text-[#5b5063]">
                    <span>
                      {selectedArtwork.lotCode} — {selectedArtwork.title} ({selectedArtwork.year})
                    </span>
                    <span>{selectedArtwork.artist} · {selectedArtwork.artistOrigin}</span>
                  </figcaption>
                </figure>

                {/* Full Poetry Reading Block for Abstract & Poetry works */}
                {selectedArtwork.poem && (
                  <section
                    aria-label="Puisi pendamping karya"
                    className="border-y border-[#dfd1e8] bg-[#faf4fc]/70 px-5 py-5 sm:px-6"
                  >
                    <div className="font-mono-label text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
                      PUISI PENDAMPING KARYA
                    </div>
                    <h3 className="mt-1.5 font-serif text-[22px] font-semibold italic text-[#141414]">
                      “{selectedArtwork.poem.title}”
                    </h3>
                    <div className="mt-4 space-y-4 font-serif text-[16px] italic leading-[1.75] text-[#28212e]">
                      {selectedArtwork.poem.stanzas.map((stanza, idx) => (
                        <p key={idx} className="m-0">
                          {stanza.map((line, lIdx) => (
                            <React.Fragment key={lIdx}>
                              {line}
                              {lIdx < stanza.length - 1 && <br />}
                            </React.Fragment>
                          ))}
                        </p>
                      ))}
                    </div>
                    <p className="mt-4 mb-0 text-xs text-[#6a5c74]">
                      — Ditulis oleh {selectedArtwork.artist}, {selectedArtwork.artistOrigin}
                    </p>
                  </section>
                )}

                {/* Curatorial Note & Museum Accession Metadata */}
                <div>
                  <h3 className="font-mono-label text-[11px] font-semibold tracking-[0.06em] text-[#6a5c74]">
                    CATATAN KURATORIAL
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.68] text-[#2d2633]">
                    {selectedArtwork.curatorialNote}
                  </p>

                  <dl className="mt-5 grid grid-cols-1 gap-y-2.5 border-t border-[#e5d9ec] pt-4 text-sm sm:grid-cols-2 sm:gap-x-6">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                        Nomor Lot &amp; Kategori
                      </dt>
                      <dd className="m-0 mt-0.5 font-medium text-[#141414]">
                        {selectedArtwork.lotCode} · {selectedArtwork.categoryLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                        Perupa
                      </dt>
                      <dd className="m-0 mt-0.5 font-medium text-[#141414]">
                        {selectedArtwork.artist} ({selectedArtwork.artistOrigin})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                        Media &amp; Teknik
                      </dt>
                      <dd className="m-0 mt-0.5 font-medium text-[#141414]">
                        {selectedArtwork.medium}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                        Dimensi
                      </dt>
                      <dd className="m-0 mt-0.5 font-medium text-[#141414]">
                        {selectedArtwork.dimensions}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                        Penyaluran Donasi
                      </dt>
                      <dd className="m-0 mt-0.5 font-semibold text-[#6b2ea8]">
                        100% hasil lelang disumbangkan ke {AUCTION_BENEFICIARY}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Right Column: Live Charity Auction & Bidding Panel */}
              <div className="flex flex-col gap-5">
                <div className="liquid-glass rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/60 pb-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#7a3fb8]">
                        Penawaran Tertinggi Saat Ini
                      </div>
                      <div
                        data-testid="current-highest-bid"
                        className="font-mono mt-1 text-[28px] font-bold leading-none tabular-nums text-[#141414]"
                      >
                        {formatRupiah(selectedCurrentBid)}
                      </div>
                    </div>
                    <div className="text-right text-xs text-[#5b5063]">
                      <div>Harga pembuka: {formatRupiah(selectedArtwork.openingBid)}</div>
                      <div className="mt-0.5">
                        Min. kelipatan: +{formatRupiah(selectedArtwork.minIncrement)}
                      </div>
                    </div>
                  </div>

                  {/* Bid Confirmation Receipt */}
                  {confirmedRecord && (
                    <div
                      role="status"
                      className="mt-4 rounded-xl border border-[#c391ec]/60 bg-[#f7eefc]/75 p-4 text-sm text-[#1d1526] backdrop-blur-md"
                    >
                      <div className="font-mono-label text-[11px] font-bold tracking-[0.05em] text-[#6b2ea8]">
                        PENAWARAN LELANG TERCATAT · {confirmedRecord.referenceCode}
                      </div>
                      <p className="mt-1.5 mb-0 leading-relaxed">
                        Terima kasih, <strong>{confirmedRecord.bidderName}</strong>! Penawaran
                        Anda sebesar{' '}
                        <strong className="tabular-nums">
                          {formatRupiah(confirmedRecord.amount)}
                        </strong>{' '}
                        untuk <em>“{selectedArtwork.title}”</em> telah tercatat untuk donasi{' '}
                        <strong>{AUCTION_BENEFICIARY}</strong>.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleCopyDonationSummary}
                          className="liquid-btn-clear inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold text-[#141414]"
                        >
                          <span className="relative z-10">
                            {copiedSummary ? 'Ringkasan disalin' : 'Salin ringkasan donasi'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const summary = buildAuctionDonationSummary(
                              selectedArtwork.lotCode,
                              selectedArtwork.title,
                              selectedArtwork.artist,
                              confirmedRecord
                            );
                            onConfirmDonationInForm(summary);
                          }}
                          className="liquid-btn-dark inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold text-white"
                        >
                          <span className="relative z-10">Konfirmasi lewat Formulir ↗</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Interactive Auction Bid Form */}
                  <form onSubmit={handleSubmitBid} className="mt-4 space-y-3.5" noValidate>
                    <div>
                      <label
                        htmlFor="auction-bid-amount"
                        className="block text-xs font-semibold text-[#2d2633]"
                      >
                        Nominal Penawaran Donasi (Rp) *
                      </label>
                      <input
                        id="auction-bid-amount"
                        type="number"
                        min={selectedMinNextBid}
                        step={selectedArtwork.minIncrement}
                        value={bidAmountInput}
                        onChange={(e) => {
                          setBidAmountInput(e.target.value);
                          setBidError('');
                        }}
                        className="liquid-input mt-1.5 min-h-[44px] w-full rounded-xl px-3.5 font-mono text-[17px] font-bold tabular-nums text-[#141414] focus:outline-none"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[50000, 100000, 250000].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => handleQuickIncrement(inc)}
                            className="liquid-btn-clear min-h-[34px] cursor-pointer whitespace-nowrap rounded-full px-3 text-xs font-semibold tabular-nums text-[#5b2691]"
                          >
                            <span className="relative z-10">+{formatRupiah(inc)}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auction-bidder-name"
                        className="block text-xs font-semibold text-[#2d2633]"
                      >
                        Nama Penawar (boleh inisial atau kosongkan untuk Anonim)
                      </label>
                      <input
                        id="auction-bidder-name"
                        type="text"
                        value={bidderName}
                        onChange={(e) => setBidderName(e.target.value)}
                        placeholder="Misal: Sari W. atau kosongkan"
                        className="liquid-input mt-1 min-h-[42px] w-full rounded-xl px-3.5 text-sm text-[#141414] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auction-bidder-contact"
                        className="block text-xs font-semibold text-[#2d2633]"
                      >
                        Kontak Konfirmasi Donasi (WhatsApp atau Email) *
                      </label>
                      <input
                        id="auction-bidder-contact"
                        type="text"
                        required
                        value={bidderContact}
                        onChange={(e) => {
                          setBidderContact(e.target.value);
                          setBidError('');
                        }}
                        placeholder="Misal: 0812-xxxx-xxxx atau nama@email.id"
                        className="liquid-input mt-1 min-h-[42px] w-full rounded-xl px-3.5 text-sm text-[#141414] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auction-bid-note"
                        className="block text-xs font-semibold text-[#2d2633]"
                      >
                        Pesan Dukungan untuk Yayasan Transpuan Yogyakarta (opsional)
                      </label>
                      <textarea
                        id="auction-bid-note"
                        rows={2}
                        value={bidNote}
                        onChange={(e) => setBidNote(e.target.value)}
                        placeholder="Tulis doa atau dukungan singkat bagi teman-teman di Yogyakarta..."
                        className="liquid-input mt-1 w-full resize-none rounded-xl px-3.5 py-2 text-sm text-[#141414] focus:outline-none"
                      />
                    </div>

                    {bidError && (
                      <p
                        role="alert"
                        className="m-0 rounded-xl border border-[#e3a0a8] bg-[#fff1f2]/85 px-3 py-2 text-xs font-medium text-[#9f1d27] backdrop-blur-sm"
                      >
                        {bidError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="liquid-btn-lav font-display inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[17px] tracking-[0.03em] text-[#141414]"
                    >
                      <span className="relative z-10">Ajukan Penawaran Lelang</span>
                      <span className="relative z-10" aria-hidden="true">↗</span>
                    </button>

                    <p className="m-0 text-[12px] leading-relaxed text-[#5c5362]">
                      Penawaran dicatat secara privat di perangkat Anda dan dapat langsung
                      diteruskan ke tim panitia untuk verifikasi serah-terima karya serta
                      penyaluran donasi ke {AUCTION_BENEFICIARY}.
                    </p>
                  </form>
                </div>

                {/* Bid History List */}
                <div className="liquid-glass rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-mono-label m-0 text-[11px] font-semibold tracking-[0.06em] text-[#5c5362]">
                      RIWAYAT PENAWARAN ({allBidsForSelected.length})
                    </h3>
                    <span className="text-[11px] text-[#7a3fb8]">Urut terbaru</span>
                  </div>
                  <ul className="mt-3 m-0 list-none divide-y divide-[#e8dcef] p-0">
                    {allBidsForSelected.map((bid) => (
                      <li key={bid.id} className="py-2.5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#141414]">
                            {bid.bidderName}
                          </span>
                          <span className="font-mono-label text-sm font-bold tabular-nums text-[#6b2ea8]">
                            {formatRupiah(bid.amount)}
                          </span>
                        </div>
                        {bid.note && (
                          <p className="mt-0.5 mb-0 text-xs italic leading-snug text-[#4d4650]">
                            “{bid.note}”
                          </p>
                        )}
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[#7b6e84]">
                          <span>{bid.timestampLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-label">{bid.referenceCode}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick switcher to browse other works in the same collection */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/55 pt-3">
                  <span className="text-xs text-[#5c5362]">Jelajahi karya lainnya:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {GALLERY_ARTWORKS.filter((a) => a.id !== selectedArtwork.id)
                      .slice(0, 3)
                      .map((other) => (
                        <button
                          key={other.id}
                          type="button"
                          onClick={(ev) => handleOpenArtwork(other, ev)}
                          className="liquid-btn-clear min-h-[34px] cursor-pointer rounded-full px-3 text-xs font-medium text-[#2d2633] hover:text-[#6b2ea8]"
                        >
                          <span className="relative z-10">
                            {other.lotCode} · {other.title}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
