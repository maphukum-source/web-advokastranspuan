import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ACTIVITY_CATEGORIES, COMMUNITY_ACTIVITIES } from '../data/activitiesContent';
import {
  buildActivityFormSummary,
  createRegistrationRecord,
  filterActivities,
  getRemainingSeats,
  validateActivityRegistration,
  type ActivityCategory,
  type ActivityFormat,
  type ActivityRegistrationRecord,
  type CommunityActivity,
} from '../utils/activities';
import { emitLavenderBurst } from './WatercolorEffects';

interface ActivitiesHubModalProps {
  open: boolean;
  registrationsByActivity: Record<string, ActivityRegistrationRecord>;
  onRegisterActivity: (
    activityId: string,
    record: ActivityRegistrationRecord
  ) => void;
  onCancelRegistration: (activityId: string) => void;
  onClose: () => void;
  onAskInChat: (prompt: string) => void;
  onForwardToHelpForm: (summaryText: string) => void;
}

const FORMAT_OPTIONS: { id: ActivityFormat; label: string }[] = [
  { id: 'semua', label: 'Semua Format' },
  { id: 'Daring', label: 'Daring' },
  { id: 'Luring', label: 'Luring' },
  { id: 'Hybrid', label: 'Hybrid' },
];

const CATEGORY_ACCENT: Record<CommunityActivity['category'], string> = {
  hukum: 'border-l-[#7a3fb8]',
  psikologi: 'border-l-[#b84a8c]',
  'art-therapy': 'border-l-[#9b5de5]',
  keamanan: 'border-l-[#3b6ca8]',
  komunitas: 'border-l-[#5f43b2]',
};

export function ActivitiesHubModal({
  open,
  registrationsByActivity,
  onRegisterActivity,
  onCancelRegistration,
  onClose,
  onAskInChat,
  onForwardToHelpForm,
}: ActivitiesHubModalProps) {
  const [activeCategory, setActiveCategory] = useState<ActivityCategory>('semua');
  const [activeFormat, setActiveFormat] = useState<ActivityFormat>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyRegistered, setOnlyRegistered] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);

  const [alias, setAlias] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [selectedActivityId, activeCategory, activeFormat, onlyRegistered]);

  const registeredIds = useMemo(
    () => new Set(Object.keys(registrationsByActivity)),
    [registrationsByActivity]
  );

  const totalRegisteredCount = registeredIds.size;

  const categoryCounts = useMemo(() => {
    const counts: Record<ActivityCategory, number> = {
      semua: COMMUNITY_ACTIVITIES.length,
      hukum: 0,
      psikologi: 0,
      'art-therapy': 0,
      keamanan: 0,
      komunitas: 0,
    };
    for (const act of COMMUNITY_ACTIVITIES) {
      counts[act.category] += 1;
    }
    return counts;
  }, []);

  const filteredActivities = useMemo(
    () =>
      filterActivities(COMMUNITY_ACTIVITIES, {
        category: activeCategory,
        format: activeFormat,
        query: searchQuery,
        onlyRegistered,
        registeredIds,
      }),
    [activeCategory, activeFormat, searchQuery, onlyRegistered, registeredIds]
  );

  const selectedActivity = useMemo(
    () => COMMUNITY_ACTIVITIES.find((a) => a.id === selectedActivityId) ?? null,
    [selectedActivityId]
  );

  if (!open) return null;

  const selectedRecord = selectedActivity
    ? registrationsByActivity[selectedActivity.id] ?? null
    : null;

  const handleOpenDetail = (
    activity: CommunityActivity,
    ev?: React.MouseEvent<HTMLElement>
  ) => {
    if (ev) {
      emitLavenderBurst(ev.clientX, ev.clientY, 'normal');
    }
    setSelectedActivityId(activity.id);
    setFormError('');
    setCopiedId(null);
  };

  const handleSubmitRegistration = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!selectedActivity) return;
    const validation = validateActivityRegistration({ alias, contact, note });
    if (!validation.valid) {
      setFormError(validation.error ?? 'Mohon lengkapi kontak aman Anda.');
      return;
    }
    setFormError('');
    const record = createRegistrationRecord(selectedActivity, {
      alias,
      contact,
      note,
    });
    onRegisterActivity(selectedActivity.id, record);
    setNote('');
  };

  const handleCopySummary = async (
    activity: CommunityActivity,
    record: ActivityRegistrationRecord
  ) => {
    const text = buildActivityFormSummary(activity, record);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback silent if clipboard blocked in headless context
    }
    setCopiedId(activity.id);
    window.setTimeout(() => setCopiedId(null), 2600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="activities-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1126]/30 p-2.5 backdrop-blur-[6px] sm:p-5"
      onClick={onClose}
    >
      <div
        className="liquid-modal relative z-[54] flex max-h-[92vh] w-full max-w-[1140px] flex-col overflow-hidden rounded-2xl text-[#141414]"
        onClick={(ev) => ev.stopPropagation()}
      >
        {/* Translucent Liquid Glass Header */}
        <div className="shrink-0 border-b border-white/70 bg-white/34 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono-label flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#7a3fb8]">
                <span>PENYULUHAN, PEMULIHAN &amp; PENGUATAN KOMUNITAS</span>
                <span aria-hidden="true">·</span>
                <span>100% GRATIS &amp; AMAN</span>
              </div>
              <h2
                id="activities-modal-title"
                className="font-display mt-1 text-[clamp(24px,3.2vw,36px)] leading-[1.02] text-[#141414]"
              >
                Daftar Kegiatan Komunitas
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              {totalRegisteredCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedActivityId(null);
                    setOnlyRegistered((prev) => !prev);
                  }}
                  aria-pressed={onlyRegistered}
                  className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-all ${
                    onlyRegistered
                      ? 'liquid-btn-dark text-white'
                      : 'liquid-btn-lav text-[#141414]'
                  }`}
                >
                  <span className="relative z-10">
                    Terdaftar: {totalRegisteredCount} kegiatan
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup daftar kegiatan"
                className="liquid-btn-clear grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-base font-bold text-[#141414]"
              >
                <span className="relative z-10">✕</span>
              </button>
            </div>
          </div>

          {/* Category Filter Tabs or Back Button */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Kategori kegiatan komunitas"
              className="liquid-glass inline-flex flex-wrap items-center gap-1 rounded-full p-1"
            >
              {ACTIVITY_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.id && !onlyRegistered;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setOnlyRegistered(false);
                      setSelectedActivityId(null);
                      setFormError('');
                    }}
                    className={`min-h-[36px] cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'liquid-btn-dark text-white'
                        : 'text-[#3c3344] hover:bg-white/60 hover:text-[#141414]'
                    }`}
                  >
                    <span className="relative z-10">
                      {cat.label} ({categoryCounts[cat.id]})
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedActivity && (
              <button
                type="button"
                onClick={() => {
                  setSelectedActivityId(null);
                  setFormError('');
                }}
                className="liquid-btn-clear inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[#141414]"
              >
                <span className="relative z-10" aria-hidden="true">←</span>
                <span className="relative z-10">Kembali ke daftar kegiatan</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6"
        >
          {!selectedActivity ? (
            <div>
              {/* Secondary Search & Format Controls */}
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-[400px]">
                  <label htmlFor="activities-search" className="sr-only">
                    Cari kegiatan berdasarkan topik, lokasi, atau fasilitator
                  </label>
                  <input
                    id="activities-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari pelatihan hukum, art therapy, psikologi, yoga..."
                    className="liquid-input min-h-[42px] w-full rounded-full px-4 text-sm text-[#141414] placeholder:text-[#6e6478]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-[#5c5362]">
                    Format:
                  </span>
                  {FORMAT_OPTIONS.map((fmt) => {
                    const active = activeFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setActiveFormat(fmt.id)}
                        aria-pressed={active}
                        className={`min-h-[34px] cursor-pointer whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-all ${
                          active
                            ? 'liquid-btn-dark text-white'
                            : 'liquid-btn-clear text-[#3c3344]'
                        }`}
                      >
                        <span className="relative z-10">{fmt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#544a5c]">
                <span>
                  Menampilkan{' '}
                  <strong className="font-semibold text-[#141414]">
                    {filteredActivities.length}
                  </strong>{' '}
                  dari {COMMUNITY_ACTIVITIES.length} program aktif · Boleh memakai nama
                  samaran saat mendaftar.
                </span>
                {(activeCategory !== 'semua' ||
                  activeFormat !== 'semua' ||
                  searchQuery.trim() !== '' ||
                  onlyRegistered) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('semua');
                      setActiveFormat('semua');
                      setSearchQuery('');
                      setOnlyRegistered(false);
                    }}
                    className="cursor-pointer font-semibold text-[#7a3fb8] underline underline-offset-4 hover:text-[#5b2691]"
                  >
                    Tampilkan semua kegiatan
                  </button>
                )}
              </div>

              {/* Activities Catalog Grid */}
              {filteredActivities.length === 0 ? (
                <div className="liquid-glass rounded-2xl p-8 text-center">
                  <p className="m-0 text-base font-semibold text-[#141414]">
                    Tidak ada kegiatan yang cocok dengan filter saat ini.
                  </p>
                  <p className="mb-4 mt-1.5 text-sm text-[#4d4650]">
                    Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat
                    seluruh jadwal pelatihan hukum, pemulihan psikologis, dan art therapy.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('semua');
                      setActiveFormat('semua');
                      setSearchQuery('');
                      setOnlyRegistered(false);
                    }}
                    className="liquid-btn-dark inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-5 text-xs font-semibold text-white"
                  >
                    <span className="relative z-10">Reset filter kegiatan</span>
                  </button>
                </div>
              ) : (
                <div
                  data-testid="activities-grid"
                  className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  {filteredActivities.map((activity) => {
                    const isRegistered = Boolean(registrationsByActivity[activity.id]);
                    const remaining = getRemainingSeats(activity, isRegistered);
                    const accentBorder = CATEGORY_ACCENT[activity.category];

                    return (
                      <article
                        key={activity.id}
                        className={`liquid-glass liquid-glass-hover flex flex-col justify-between rounded-2xl border-l-4 ${accentBorder} p-5`}
                      >
                        <div>
                          <div className="font-mono-label flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.04em]">
                            <span className="text-[#7a3fb8]">
                              {activity.code} · {activity.categoryLabel.toUpperCase()}
                            </span>
                            <span className="text-[#4a3e54]">
                              {activity.format} · {activity.duration}
                            </span>
                          </div>

                          <h3 className="mt-2 text-[19px] font-bold leading-snug text-[#141414]">
                            {activity.title}
                          </h3>

                          <p className="mt-2 text-[14px] leading-relaxed text-[#3f3745]">
                            {activity.summary}
                          </p>

                          <dl className="mt-3.5 space-y-1.5 border-t border-white/60 pt-3 text-[13px] text-[#352d3c]">
                            <div className="flex items-start gap-2">
                              <dt className="shrink-0 font-semibold text-[#6a5c74]">
                                Jadwal:
                              </dt>
                              <dd className="m-0 font-medium text-[#141414]">
                                {activity.schedule}
                              </dd>
                            </div>
                            <div className="flex items-start gap-2">
                              <dt className="shrink-0 font-semibold text-[#6a5c74]">
                                Lokasi:
                              </dt>
                              <dd className="m-0">{activity.location}</dd>
                            </div>
                            <div className="flex items-start gap-2">
                              <dt className="shrink-0 font-semibold text-[#6a5c74]">
                                Fasilitator:
                              </dt>
                              <dd className="m-0">{activity.facilitator}</dd>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/60 pt-3.5">
                          <div className="text-xs font-semibold tabular-nums">
                            {isRegistered ? (
                              <span className="text-[#6b2ea8]">
                                ✓ Anda terdaftar · Sisa {remaining} kursi
                              </span>
                            ) : (
                              <span className="text-[#4a3e54]">
                                Sisa {remaining} dari {activity.capacity} kursi · Gratis
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(ev) => handleOpenDetail(activity, ev)}
                            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-bold ${
                              isRegistered
                                ? 'liquid-btn-dark text-white'
                                : 'liquid-btn-lav text-[#141414]'
                            }`}
                          >
                            <span className="relative z-10">
                              {isRegistered ? 'Lihat Tiket & Detail' : 'Detail & Daftar'}
                            </span>
                            <span className="relative z-10" aria-hidden="true">↗</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* ACTIVITY DETAIL & REGISTRATION VIEW */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Left Column: Full Activity Details */}
              <div className="space-y-5">
                <div>
                  <div className="font-mono-label flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.05em] text-[#7a3fb8]">
                    <span>{selectedActivity.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedActivity.categoryLabel.toUpperCase()}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedActivity.format} ({selectedActivity.duration})
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-[clamp(26px,3.2vw,38px)] leading-[1.04] text-[#141414]">
                    {selectedActivity.title}
                  </h3>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-[#2d2633]">
                    {selectedActivity.summary}
                  </p>
                </div>

                {/* Structured Metadata */}
                <dl className="liquid-glass grid grid-cols-1 gap-4 rounded-2xl p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-label text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                      Jadwal Pelaksanaan
                    </dt>
                    <dd className="m-0 mt-1 font-semibold text-[#141414]">
                      {selectedActivity.schedule}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                      Lokasi / Kanal
                    </dt>
                    <dd className="m-0 mt-1 font-medium text-[#141414]">
                      {selectedActivity.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                      Fasilitator &amp; Pendamping
                    </dt>
                    <dd className="m-0 mt-1 font-medium text-[#141414]">
                      {selectedActivity.facilitator}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-label text-[11px] uppercase tracking-[0.05em] text-[#6a5c74]">
                      Biaya &amp; Kuota
                    </dt>
                    <dd className="m-0 mt-1 font-semibold text-[#6b2ea8] tabular-nums">
                      100% Gratis · Sisa{' '}
                      {getRemainingSeats(selectedActivity, Boolean(selectedRecord))}{' '}
                      dari {selectedActivity.capacity} kursi
                    </dd>
                  </div>
                </dl>

                {/* What You Get */}
                <div className="liquid-glass rounded-2xl p-5">
                  <h4 className="font-mono-label m-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7a3fb8]">
                    Yang Akan Anda Pelajari &amp; Dapatkan
                  </h4>
                  <ul className="mb-0 mt-3 space-y-2.5 pl-0 list-none text-[14.5px] leading-relaxed text-[#221c27]">
                    {selectedActivity.whatYouGet.map((point, idx) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="font-mono-label mt-0.5 text-xs font-bold text-[#7a3fb8]">
                          0{idx + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Preparation & Privacy Assurance */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="liquid-glass rounded-2xl p-4 text-sm">
                    <div className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6a5c74]">
                      Persiapan Singkat
                    </div>
                    <p className="mb-0 mt-1.5 leading-relaxed text-[#2d2633]">
                      {selectedActivity.preparation}
                    </p>
                  </div>
                  <div className="liquid-glass rounded-2xl p-4 text-sm">
                    <div className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.05em] text-[#7a3fb8]">
                      Jaminan Privasi &amp; Ruang Aman
                    </div>
                    <p className="mb-0 mt-1.5 leading-relaxed text-[#2d2633]">
                      {selectedActivity.privacyNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Registration Form or Confirmation Ticket */}
              <div className="flex flex-col gap-4">
                <div className="liquid-glass rounded-2xl p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-2 border-b border-white/60 pb-3.5">
                    <div>
                      <div className="font-mono-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7a3fb8]">
                        Pendaftaran Privat &amp; Gratis
                      </div>
                      <div
                        data-testid="activity-remaining-seats"
                        className="mt-1 text-xl font-bold tabular-nums text-[#141414]"
                      >
                        Sisa{' '}
                        {getRemainingSeats(selectedActivity, Boolean(selectedRecord))}{' '}
                        kursi tersedia
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#5c5362] tabular-nums">
                      Kapasitas {selectedActivity.capacity}
                    </span>
                  </div>

                  {selectedRecord ? (
                    <div
                      role="status"
                      className="mt-4 space-y-3.5 rounded-xl border border-[#c391ec]/65 bg-[#f7eefc]/85 p-4 text-sm text-[#1d1526]"
                    >
                      <div className="font-mono-label text-[11px] font-bold tracking-[0.05em] text-[#6b2ea8]">
                        PENDAFTARAN TERCATAT · {selectedRecord.referenceCode}
                      </div>
                      <p className="m-0 leading-relaxed">
                        Terima kasih, <strong>{selectedRecord.alias}</strong>! Kursi Anda
                        untuk <strong>{selectedActivity.title}</strong> telah diamankan.
                        Tautan ruang aman atau petunjuk lokasi akan dikirim privat ke{' '}
                        <strong>{selectedRecord.contact}</strong>.
                      </p>
                      <div className="text-xs text-[#544a5c]">
                        Dicatat: {selectedRecord.registeredAtLabel}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopySummary(selectedActivity, selectedRecord)
                          }
                          className="liquid-btn-clear inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold text-[#141414]"
                        >
                          <span className="relative z-10">
                            {copiedId === selectedActivity.id
                              ? 'Ringkasan disalin ✓'
                              : 'Salin tiket pendaftaran'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onForwardToHelpForm(
                              buildActivityFormSummary(selectedActivity, selectedRecord)
                            )
                          }
                          className="liquid-btn-dark inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-xs font-semibold text-white"
                        >
                          <span className="relative z-10">
                            Kirim ke Formulir Tim ↗
                          </span>
                        </button>
                      </div>

                      <div className="border-t border-[#dec7f2] pt-2.5">
                        <button
                          type="button"
                          onClick={() => onCancelRegistration(selectedActivity.id)}
                          className="cursor-pointer text-xs font-semibold text-[#7d2431] underline underline-offset-4 hover:text-[#a61d2f]"
                        >
                          Batalkan pendaftaran kegiatan ini
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmitRegistration}
                      className="mt-4 space-y-3.5"
                      noValidate
                    >
                      <div>
                        <label
                          htmlFor="activity-reg-alias"
                          className="block text-xs font-semibold text-[#2d2633]"
                        >
                          Nama panggilan (boleh nama samaran)
                        </label>
                        <input
                          id="activity-reg-alias"
                          type="text"
                          value={alias}
                          onChange={(e) => setAlias(e.target.value)}
                          placeholder="Misal: Rara atau kosongkan untuk Anonim"
                          className="liquid-input mt-1 min-h-[42px] w-full rounded-xl px-3.5 text-sm text-[#141414]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="activity-reg-contact"
                          className="block text-xs font-semibold text-[#2d2633]"
                        >
                          Kontak aman untuk pengiriman tautan / lokasi *
                        </label>
                        <input
                          id="activity-reg-contact"
                          type="text"
                          required
                          value={contact}
                          onChange={(e) => {
                            setContact(e.target.value);
                            setFormError('');
                          }}
                          placeholder="WhatsApp, Signal, atau Email aktif"
                          className="liquid-input mt-1 min-h-[42px] w-full rounded-xl px-3.5 text-sm text-[#141414]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="activity-reg-note"
                          className="block text-xs font-semibold text-[#2d2633]"
                        >
                          Kebutuhan aksesibilitas / catatan khusus (opsional)
                        </label>
                        <textarea
                          id="activity-reg-note"
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Misal: ikut daring tanpa kamera, butuh juru bahasa, atau pertanyaan awal..."
                          className="liquid-input mt-1 w-full resize-none rounded-xl px-3.5 py-2 text-sm text-[#141414]"
                        />
                      </div>

                      {formError && (
                        <p
                          role="alert"
                          className="m-0 rounded-xl border border-[#e3a0a8] bg-[#fff1f2]/88 px-3 py-2 text-xs font-medium text-[#9f1d27]"
                        >
                          {formError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="liquid-btn-lav font-display inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[17px] tracking-[0.03em] text-[#141414]"
                      >
                        <span className="relative z-10">Daftar Kegiatan Ini</span>
                        <span className="relative z-10" aria-hidden="true">↗</span>
                      </button>

                      <p className="m-0 text-[12px] leading-relaxed text-[#5c5362]">
                        Pendaftaran dicatat privat di perangkat Anda dan langsung terhapus
                        otomatis bila Anda menekan tombol <strong>Keluar cepat</strong>.
                      </p>
                    </form>
                  )}
                </div>

                {/* Ask in Chat Shortcut */}
                <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                  <div className="min-w-0 flex-1 text-xs leading-relaxed text-[#3d3444]">
                    Masih ragu atau ingin menanyakan detail kegiatan ini terlebih dulu?
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAskInChat(
                        `Halo, saya ingin bertanya lebih lanjut tentang kegiatan "${selectedActivity.title}" (${selectedActivity.schedule}).`
                      )
                    }
                    className="liquid-btn-clear inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#141414]"
                  >
                    <span className="relative z-10">Tanya di Chat</span>
                  </button>
                </div>

                {/* Quick switcher to browse related activities */}
                <div className="border-t border-white/55 pt-3">
                  <div className="mb-2 text-xs font-medium text-[#5c5362]">
                    Kegiatan menarik lainnya:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMUNITY_ACTIVITIES.filter((a) => a.id !== selectedActivity.id)
                      .slice(0, 3)
                      .map((other) => (
                        <button
                          key={other.id}
                          type="button"
                          onClick={(ev) => handleOpenDetail(other, ev)}
                          className="liquid-btn-clear min-h-[34px] cursor-pointer rounded-full px-3 text-left text-xs font-medium text-[#2d2633] hover:text-[#6b2ea8]"
                        >
                          <span className="relative z-10">
                            {other.code} · {other.title.slice(0, 34)}
                            {other.title.length > 34 ? '…' : ''}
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
