import React, { useEffect, useState } from 'react';
import { ASSETS, FAQ_ITEMS } from '../data/advocacyContent';
import {
  HELP_TOPICS,
  buildSubmissionSummary,
  validateHelpRequest,
  type HelpSubmissionReceipt,
  type HelpTopic,
} from '../utils/advocacy';
import {
  normalizeReferenceId,
  type PublicHelpCaseStatus,
} from '../utils/caseStore';
import {
  DEFAULT_HELP_RECIPIENT_EMAIL,
  buildHelpMailtoUrl,
  type EmailNotificationResult,
} from '../utils/helpEmail';
import { buildWhatsAppChatUrl } from '../utils/whatsapp';
import { FairyDustCanvas } from './WatercolorEffects';

export interface FormDraftPrefill {
  text: string;
  nonce: number;
}

interface RecoveryAndHelpSectionProps {
  selectedTopic: HelpTopic;
  prefillDraft?: FormDraftPrefill | null;
  onSelectTopic: (topic: HelpTopic) => void;
  onOpenConsult: () => void;
  onOpenActivities: () => void;
}

export function RecoveryAndHelpSection({
  selectedTopic,
  prefillDraft,
  onSelectTopic,
  onOpenConsult,
  onOpenActivities,
}: RecoveryAndHelpSectionProps) {
  const [nama, setNama] = useState('');
  const [topik, setTopik] = useState<HelpTopic>(selectedTopic);
  const [kontak, setKontak] = useState('');
  const [cerita, setCerita] = useState('');
  const [darurat, setDarurat] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<HelpSubmissionReceipt | null>(null);
  const [emailNotice, setEmailNotice] =
    useState<EmailNotificationResult | null>(null);
  const [receiptSummaryMeta, setReceiptSummaryMeta] = useState<{
    darurat: boolean;
    ceritaRingkas: string;
    ceritaLengkap: string;
    createdAt: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [draftTransferred, setDraftTransferred] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Case status lookup state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<PublicHelpCaseStatus | null>(
    null
  );

  useEffect(() => {
    setTopik(selectedTopic);
  }, [selectedTopic]);

  useEffect(() => {
    if (prefillDraft && prefillDraft.text.trim()) {
      setCerita(prefillDraft.text);
      setDraftTransferred(true);
    }
  }, [prefillDraft]);

  const handleSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const values = { nama, topik, kontak, cerita, darurat };
    const validation = validateHelpRequest(values);
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Mohon lengkapi informasi kontak aman Anda.');
      setReceipt(null);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    setCopiedRef(false);

    try {
      const response = await fetch('/api/help-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok || !data?.referenceId) {
        throw new Error(data?.error || 'Gagal menyimpan permintaan di posko.');
      }

      const serverReceipt: HelpSubmissionReceipt = {
        referenceId: String(data.referenceId),
        alias: String(data.alias || 'Sahabat Anonim'),
        topik: (data.topik as HelpTopic) || topik,
        kontak: String(data.kontak || kontak),
        darurat: Boolean(data.darurat ?? darurat),
        message: String(data.message || ''),
        emergencyBanner: data.emergencyBanner
          ? String(data.emergencyBanner)
          : undefined,
      };
      setReceipt(serverReceipt);
      setEmailNotice(
        data.emailNotification
          ? (data.emailNotification as EmailNotificationResult)
          : {
              recipient: DEFAULT_HELP_RECIPIENT_EMAIL,
              status: 'pending_config',
            }
      );
      setReceiptSummaryMeta({
        darurat,
        ceritaRingkas: cerita.trim().slice(0, 180),
        ceritaLengkap: cerita.trim(),
        createdAt: String(data.createdAt || new Date().toISOString()),
      });
      setLookupCode(serverReceipt.referenceId);
      if (data.status) {
        setLookupResult(data.status as PublicHelpCaseStatus);
        setLookupError(null);
      }
    } catch {
      // Graceful local fallback if server is temporarily unreachable
      const fallback = buildSubmissionSummary(values);
      setReceipt(fallback);
      setEmailNotice({
        recipient: DEFAULT_HELP_RECIPIENT_EMAIL,
        status: 'pending_config',
      });
      setReceiptSummaryMeta({
        darurat,
        ceritaRingkas: cerita.trim().slice(0, 180),
        ceritaLengkap: cerita.trim(),
        createdAt: new Date().toISOString(),
      });
      setLookupCode(fallback.referenceId);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupStatus = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const normalized = normalizeReferenceId(lookupCode);
    if (!normalized) {
      setLookupError('Masukkan kode rujukan yang valid, misalnya ADV-7A4C2B.');
      setLookupResult(null);
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    try {
      const response = await fetch(
        `/api/help-requests/${encodeURIComponent(normalized)}`
      );
      const data = await response.json();
      if (!response.ok || !data?.status) {
        setLookupResult(null);
        setLookupError(
          data?.error ||
            'Kode rujukan belum ditemukan. Periksa kembali atau hubungi WhatsApp 0821-3719-2562.'
        );
        return;
      }
      setLookupResult(data.status as PublicHelpCaseStatus);
    } catch {
      setLookupResult(null);
      setLookupError(
        'Gagal terhubung ke posko. Coba beberapa saat lagi atau hubungi WhatsApp 0821-3719-2562.'
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCopyRef = async (refId: string) => {
    try {
      await navigator.clipboard.writeText(refId);
    } catch {
      // Ignore clipboard error in restricted headless contexts
    }
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 2400);
  };

  const handleClearForm = () => {
    setNama('');
    setKontak('');
    setCerita('');
    setDarurat(false);
    setErrorMsg(null);
    setReceipt(null);
    setEmailNotice(null);
    setReceiptSummaryMeta(null);
    setCopiedRef(false);
    setDraftTransferred(false);
  };

  const waReceiptHref = receipt
    ? buildWhatsAppChatUrl(
        [
          `Kode Rujukan: ${receipt.referenceId}`,
          `Jenis Bantuan: ${receipt.topik}`,
          receiptSummaryMeta?.darurat ? 'Prioritas: DARURAT (butuh respons cepat)' : 'Prioritas: Reguler',
          receiptSummaryMeta?.ceritaRingkas
            ? `Ringkasan: ${receiptSummaryMeta.ceritaRingkas}`
            : 'Saya baru mengirim permintaan bantuan melalui formulir situs.',
        ].join('\n'),
        receipt.alias
      )
    : '';

  const mailtoReceiptHref = receipt
    ? buildHelpMailtoUrl(
        {
          referenceId: receipt.referenceId,
          alias: receipt.alias,
          topik: receipt.topik,
          kontak: receipt.kontak,
          cerita: receiptSummaryMeta?.ceritaLengkap || '',
          darurat: receipt.darurat,
          createdAt: receiptSummaryMeta?.createdAt || new Date().toISOString(),
        },
        emailNotice?.recipient || DEFAULT_HELP_RECIPIENT_EMAIL
      )
    : '';

  return (
    <>
      {/* Penyuluhan & Pemulihan (Dark Band) */}
      <section
        id="kegiatan"
        className="dark-edge relative mt-8 overflow-hidden bg-[#0d0c0e] py-14 text-[#f4eef6] sm:py-18 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_48%,rgba(195,145,236,0.26),transparent_54%),radial-gradient(ellipse_at_24%_30%,rgba(242,150,210,0.14),transparent_52%)]"
        />
        <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <div className="font-mono-label text-[#c391ec]">
              PENYULUHAN &amp; PEMULIHAN
              <span className="mt-2.5 block h-[2px] w-9 bg-current" aria-hidden="true" />
            </div>

            <div className="relative my-5">
              <FairyDustCanvas
                className="absolute -left-[12%] -top-[40%] z-[2] h-[170%] w-[124%]"
                colors={[
                  '195,145,236',
                  '215,180,250',
                  '235,190,240',
                  '255,255,255',
                  '180,130,235',
                ]}
                density={20}
              />
              <h2 className="font-display relative z-10 text-[clamp(40px,5.4vw,72px)] italic leading-[0.94] text-[#f4eef6]">
                Belajar hak, <em className="not-italic text-[#c391ec]">pulih</em> bersama.
              </h2>
            </div>

            <p className="mb-6 max-w-[54ch] text-[17px] leading-[1.6] text-[#cfc6d4]">
              Penyuluhan hukum, kelompok dukungan sebaya yang didampingi konselor,
              dan pelatihan paralegal. Tujuannya membantu Anda memahami hak,
              mengambil langkah hukum yang tepat, dan memulihkan diri dengan aman.
            </p>

            <button
              type="button"
              onClick={onOpenActivities}
              className="liquid-btn-lav font-display inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[17px] tracking-[0.03em] text-[#141414]"
            >
              <span className="relative z-10">Daftar kegiatan</span>
              <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </button>
          </div>

          <div className="liquid-glass-dark mx-auto w-full max-w-[540px] rounded-3xl p-3 sm:p-4 lg:ml-auto lg:mr-0">
            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0d0c0e]"
              role="img"
              aria-label="Lukisan cat air empat tangan beragam yang terangkat bersama di bawah hati 3D berkilau"
            >
              {/* Hand-painted fine-art watercolor hands reaching upward in solidarity */}
              <img
                src={ASSETS.kegiatanHandsWarm}
                alt="Lukisan cat air tangan-tangan hangat terangkat bersama"
                loading="lazy"
                className="h-full w-full object-cover object-bottom"
              />
              {/* Soft radial vignette so the watercolor artwork melts seamlessly into the dark glass frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_54%,transparent_54%,rgba(13,12,14,0.82)_100%)]"
              />

              {/* Sculptural 3D glossy crystal-rose heart floating inside the luminous watercolor aura */}
              <svg
                className="lglow pointer-events-none absolute left-1/2 top-[3%] h-[49%] w-[54%] -translate-x-1/2 overflow-visible"
                viewBox="0 0 240 210"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="heart3dHalo" cx="50%" cy="48%" r="50%">
                    <stop offset="0%" stopColor="#ffdbf0" stopOpacity="0.92" />
                    <stop offset="36%" stopColor="#ff74be" stopOpacity="0.48" />
                    <stop offset="72%" stopColor="#c391ec" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#c391ec" stopOpacity="0" />
                  </radialGradient>
                  {/* Volumetric 3D spherical ruby-rose body gradient */}
                  <radialGradient
                    id="heart3dBody"
                    cx="36%"
                    cy="28%"
                    r="72%"
                    fx="32%"
                    fy="24%"
                  >
                    <stop offset="0%" stopColor="#ffe3f4" />
                    <stop offset="22%" stopColor="#ff88c8" />
                    <stop offset="56%" stopColor="#e6308d" />
                    <stop offset="84%" stopColor="#9f145e" />
                    <stop offset="100%" stopColor="#5c0838" />
                  </radialGradient>
                  {/* Secondary deep lavender-magenta rim bounce from bottom right */}
                  <linearGradient id="heart3dRim" x1="15%" y1="10%" x2="88%" y2="92%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                    <stop offset="38%" stopColor="#ffd1ec" stopOpacity="0.32" />
                    <stop offset="75%" stopColor="#b964e8" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#ffc0e6" stopOpacity="0.82" />
                  </linearGradient>
                  {/* Glossy convex specular dome highlight */}
                  <linearGradient id="heart3dGloss" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                    <stop offset="55%" stopColor="#ffeaf7" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  {/* Bottom reflected lavender glow on lower heart curve */}
                  <linearGradient id="heart3dBounce" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e7baff" stopOpacity="0" />
                    <stop offset="55%" stopColor="#f5c6ff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.78" />
                  </linearGradient>
                  <filter id="heart3dSoftBlur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.2" />
                  </filter>
                </defs>

                {/* Pulsing luminous halo behind the 3D heart */}
                <circle className="halo" cx="120" cy="102" r="88" fill="url(#heart3dHalo)" />

                {/* Sculptural 3D Heart Assembly */}
                <g className="lheart">
                  {/* Soft extruded back shadow depth layer */}
                  <path
                    d="M120 75 C106 50 66 51 62 84 C58 113 84 134 120 163 C156 134 182 113 178 84 C174 51 134 50 120 75 Z"
                    transform="translate(0 6)"
                    fill="#380624"
                    opacity="0.72"
                    filter="url(#heart3dSoftBlur)"
                  />

                  {/* Main volumetric 3D heart body */}
                  <path
                    d="M120 72 C106 47 66 48 62 81 C58 110 84 131 120 160 C156 131 182 110 178 81 C174 48 134 47 120 72 Z"
                    fill="url(#heart3dBody)"
                    stroke="url(#heart3dRim)"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />

                  {/* Inner volumetric crease shading between left & right lobes */}
                  <path
                    d="M120 72 C117 81 118 93 120 100 C122 93 123 81 120 72 Z"
                    fill="#780c45"
                    opacity="0.38"
                    filter="url(#heart3dSoftBlur)"
                  />

                  {/* Left lobe glossy curved glass highlight */}
                  <path
                    d="M74 79 C75 63 92 58 104 65 C107 67 104 75 97 75 C89 75 82 81 80 91 C79 96 73 91 74 79 Z"
                    fill="url(#heart3dGloss)"
                  />
                  {/* Crisp specular sparkle bead on left dome */}
                  <ellipse
                    cx="85"
                    cy="70"
                    rx="7"
                    ry="4"
                    transform="rotate(-28 85 70)"
                    fill="#ffffff"
                    opacity="0.92"
                  />

                  {/* Right lobe subtle secondary highlight */}
                  <path
                    d="M134 65 C146 58 162 63 165 77 C160 72 150 69 140 73 C135 74 131 68 134 65 Z"
                    fill="#ffffff"
                    opacity="0.48"
                  />

                  {/* Bottom-right bounced light rim giving physical 3D roundness */}
                  <path
                    d="M122 153 C149 131 169 113 171 91 C167 110 148 128 122 148 Z"
                    fill="url(#heart3dBounce)"
                    opacity="0.88"
                  />
                </g>

                {/* Twinkling crystal starlight accents around the 3D heart */}
                <g fill="#ffffff">
                  <path
                    className="tw"
                    style={{ '--t': '0s' } as React.CSSProperties}
                    transform="translate(46 58)"
                    d="M0 -10 L2.4 -2.4 10 0 2.4 2.4 0 10 -2.4 2.4 -10 0 -2.4 -2.4Z"
                  />
                  <path
                    className="tw"
                    style={{ '--t': '0.45s' } as React.CSSProperties}
                    transform="translate(194 64) scale(0.85)"
                    d="M0 -10 L2.4 -2.4 10 0 2.4 2.4 0 10 -2.4 2.4 -10 0 -2.4 -2.4Z"
                  />
                  <path
                    className="tw"
                    style={{ '--t': '0.9s' } as React.CSSProperties}
                    transform="translate(182 134) scale(0.65)"
                    d="M0 -10 L2.4 -2.4 10 0 2.4 2.4 0 10 -2.4 2.4 -10 0 -2.4 -2.4Z"
                  />
                  <path
                    className="tw"
                    style={{ '--t': '1.25s' } as React.CSSProperties}
                    transform="translate(56 128) scale(0.72)"
                    d="M0 -10 L2.4 -2.4 10 0 2.4 2.4 0 10 -2.4 2.4 -10 0 -2.4 -2.4Z"
                  />
                  <path
                    className="tw"
                    style={{ '--t': '0.7s' } as React.CSSProperties}
                    transform="translate(120 26) scale(0.62)"
                    d="M0 -10 L2.4 -2.4 10 0 2.4 2.4 0 10 -2.4 2.4 -10 0 -2.4 -2.4Z"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Ajukan Bantuan Form */}
      <section
        id="bantuan"
        className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr]">
          {/* Soft pastel watercolor refraction aura behind the crystal help form & lookup cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-5 -inset-y-4 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_74%_36%,rgba(195,145,236,0.44),transparent_56%),radial-gradient(ellipse_at_68%_78%,rgba(242,168,214,0.40),transparent_58%),radial-gradient(ellipse_at_22%_72%,rgba(167,118,228,0.34),transparent_56%)] blur-2xl"
          />
          <div>
            <div className="font-mono-label text-[#141414]">
              AJUKAN BANTUAN
              <span className="mt-2.5 block h-[2px] w-9 bg-current" aria-hidden="true" />
            </div>
            <div className="relative mt-4">
              <FairyDustCanvas
                className="absolute -inset-x-6 -inset-y-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
                density={16}
              />
              <h2 className="font-display wash-heading wash-heading-violet mb-4 text-[clamp(36px,4.6vw,56px)] text-[#141414]">
                Ceritakan sebisanya. Kami yang menghubungi.
              </h2>
            </div>
            <p className="text-[16.5px] leading-[1.6] text-[#141414]">
              Anda tidak wajib memakai nama asli. Pilih cara kontak yang paling aman
              untuk Anda.
            </p>
            <ul className="my-5 list-disc space-y-2.5 pl-5 text-[15.5px] leading-[1.55] text-[#4d4650]">
              <li>Gunakan perangkat dan nomor yang tidak dipantau orang lain.</li>
              <li>
                Pakai mode penyamaran (incognito) agar riwayat tidak tersimpan.
              </li>
              <li>
                Tombol <strong className="font-semibold text-[#141414]">Keluar cepat</strong>{' '}
                di pojok kanan bawah langsung menyamarkan halaman ini.
              </li>
            </ul>
            <div className="liquid-glass mt-6 rounded-2xl p-5">
              <p className="m-0 text-sm font-semibold text-[#141414]">
                Ingin bertanya cepat lebih dulu?
              </p>
              <p className="mb-3.5 mt-1 text-[13.5px] leading-relaxed text-[#32293a]">
                Tanyakan hak hukum, langkah menyimpan bukti, pencegahan kekerasan,
                atau layanan situs ini melalui chat Konsultasi Daring.
              </p>
              <button
                type="button"
                onClick={onOpenConsult}
                className="liquid-btn-dark font-display inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-5 text-[15px] tracking-[0.03em] text-white"
              >
                <svg className="relative z-10 h-4 w-4 shrink-0 text-[#e1c4fb]" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M4 5h16v11H9l-5 4z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                  />
                </svg>
                <span className="relative z-10">Buka Chat Konsultasi Daring</span>
              </button>
            </div>

            {/* Privacy-safe Case Status Lookup Card */}
            <div className="liquid-glass mt-4 rounded-2xl p-5">
              <div className="font-mono-label text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
                LACAK PROGRES · TANPA DATA PRIBADI
              </div>
              <p className="mb-1 mt-1 text-sm font-semibold text-[#141414]">
                Cek status kode rujukan Anda
              </p>
              <p className="mb-3 mt-0 text-[13px] leading-relaxed text-[#32293a]">
                Masukkan kode rujukan (misal <span className="font-mono-label font-semibold text-[#6b2ea8]">ADV-7A4C2B</span>).
                Halaman ini hanya menampilkan tahap penanganan tanpa kontak atau cerita Anda.
              </p>
              <form
                onSubmit={handleLookupStatus}
                className="flex flex-wrap items-center gap-2"
              >
                <label className="sr-only" htmlFor="lookup-ref-input">
                  Kode rujukan bantuan
                </label>
                <input
                  id="lookup-ref-input"
                  type="text"
                  autoComplete="off"
                  value={lookupCode}
                  onChange={(e) => {
                    setLookupCode(e.target.value.toUpperCase());
                    if (lookupError) setLookupError(null);
                  }}
                  placeholder="ADV-XXXXXX"
                  className="liquid-input font-mono-label min-h-[42px] min-w-[160px] flex-1 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.06em] text-[#141414] placeholder:font-normal placeholder:normal-case placeholder:tracking-normal"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="btn-3d-glass-lavender inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full px-4 text-xs font-bold text-[#2b1047] disabled:opacity-60"
                >
                  <span className="relative z-10">
                    {lookupLoading ? 'Memeriksa...' : 'Cek Status'}
                  </span>
                </button>
              </form>

              {lookupError && (
                <p
                  role="alert"
                  className="mb-0 mt-3 rounded-xl border border-[#b4232a]/30 bg-[#fdf2f2] px-3 py-2 text-xs text-[#8a1a20]"
                >
                  {lookupError}
                </p>
              )}

              {lookupResult && (
                <div
                  role="status"
                  data-testid="case-status-result"
                  className="mt-3.5 space-y-2.5 rounded-xl border border-[#c391ec]/55 bg-white/75 p-3.5 text-xs text-[#141414]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-label font-bold text-[#7a3fb8]">
                      {lookupResult.referenceId}
                    </span>
                    <span className="font-semibold text-[#3d3444]">
                      {lookupResult.topik} ·{' '}
                      {lookupResult.darurat ? 'Prioritas Darurat' : 'Reguler'}
                    </span>
                  </div>
                  <p className="m-0 font-semibold text-[#4a1d7c]">
                    {lookupResult.statusLabel}
                  </p>
                  <ol className="m-0 list-none space-y-1.5 p-0">
                    {lookupResult.timeline.map((step, idx) => (
                      <li
                        key={step.label}
                        className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[11.5px] ${
                          step.done
                            ? 'border-[#8440c6]/45 bg-[#ead6f8]/65 font-semibold text-[#3b1566]'
                            : 'border-[#e6dde8] bg-white/60 text-[#5c5363]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono-label shrink-0 font-bold"
                        >
                          {step.done ? '✓' : `${idx + 1}.`}
                        </span>
                        <span>{step.label}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="liquid-glass-form grid gap-4 rounded-2xl border-t-4 border-t-[#8440c6]/80 p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/75 pb-3">
              <span className="font-mono-label flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.05em] text-[#7a3fb8]">
                <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2L4 5v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V5l-8-3z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                  />
                </svg>
                Formulir Aman &amp; Rahasia
              </span>
              <span className="text-[12px] font-medium text-[#3d3444]">Tanpa pelacak &amp; cookie</span>
            </div>

            {draftTransferred && (
              <div
                role="status"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#c391ec]/45 bg-[#f5ecfa]/75 px-3.5 py-2.5 text-[13px] text-[#4a1d7c] backdrop-blur-sm"
              >
                <span>
                  Ringkasan telah dipindahkan ke kolom cerita. Anda bebas menyuntingnya
                  sebelum mengirim.
                </span>
                <button
                  type="button"
                  onClick={() => setDraftTransferred(false)}
                  aria-label="Tutup pemberitahuan"
                  className="cursor-pointer border-0 bg-transparent px-1 text-sm font-bold text-[#4a1d7c]"
                >
                  ✕
                </button>
              </div>
            )}

            <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
              <span>Nama panggilan (boleh samaran)</span>
              <input
                id="f-nama"
                type="text"
                autoComplete="off"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Misal: Rara"
                className="liquid-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-base font-normal text-[#141414] placeholder:text-[#3d3444]/65"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
              <span>Jenis bantuan</span>
              <select
                id="f-topik"
                value={topik}
                onChange={(e) => {
                  const val = e.target.value as HelpTopic;
                  setTopik(val);
                  onSelectTopic(val);
                }}
                className="liquid-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-base font-normal text-[#141414]"
              >
                {HELP_TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
              <span>Cara aman menghubungi Anda *</span>
              <input
                id="f-kontak"
                type="text"
                autoComplete="off"
                required
                aria-invalid={Boolean(errorMsg)}
                value={kontak}
                onChange={(e) => {
                  setKontak(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Email, Signal, atau WhatsApp"
                className="liquid-input min-h-[46px] w-full rounded-xl px-3.5 py-2.5 text-base font-normal text-[#141414] placeholder:text-[#3d3444]/65"
              />
            </label>

            <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
              <span>Apa yang terjadi? (singkat saja)</span>
              <textarea
                id="f-cerita"
                value={cerita}
                onChange={(e) => setCerita(e.target.value)}
                placeholder="Tuliskan seperlunya. Detail bisa dibicarakan nanti."
                className="liquid-input min-h-[110px] w-full resize-y rounded-xl px-3.5 py-2.5 text-base font-normal text-[#141414] placeholder:text-[#3d3444]/65"
              />
            </label>

            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-sm backdrop-blur-sm transition-colors ${
                darurat
                  ? 'border-[#b4232a]/60 bg-[#fdf0f1]/78 font-semibold text-[#8a1a20]'
                  : 'border-white/75 bg-white/46 font-normal text-[#141414] hover:border-[#b4232a]/45 hover:bg-white/68'
              }`}
            >
              <input
                id="f-aman"
                type="checkbox"
                checked={darurat}
                onChange={(e) => setDarurat(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#b4232a]"
              />
              <span>Saya sedang dalam bahaya dan butuh bantuan segera</span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="liquid-btn-lav font-display inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[17px] tracking-[0.03em] text-[#141414] disabled:opacity-60"
              >
                <span className="relative z-10">
                  {submitting ? 'Mengirim...' : 'Kirim permintaan'}
                </span>
                <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                  <use href="#arr" />
                </svg>
              </button>
              {(nama || kontak || cerita || darurat || receipt) && (
                <button
                  type="button"
                  onClick={handleClearForm}
                  className="liquid-btn-clear inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-4 text-sm font-medium text-[#3d3444]"
                >
                  <span className="relative z-10">Hapus isian</span>
                </button>
              )}
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded border border-[#b4232a]/35 bg-[#fdf2f2] p-3.5 text-sm text-[#8a1a20]"
              >
                <strong className="font-semibold">Perlu dilengkapi: </strong>
                {errorMsg}
              </div>
            )}

            {receipt && (
              <div
                role="status"
                data-testid="help-submission-receipt"
                className="space-y-3 rounded-xl border border-[#c391ec] bg-[#ead6f8]/65 p-4 text-sm text-[#141414]"
              >
                {receipt.emergencyBanner && (
                  <p className="m-0 rounded-lg bg-[#b4232a] px-3 py-2 font-semibold text-white">
                    Prioritas darurat: {receipt.emergencyBanner}
                  </p>
                )}
                <div className="font-mono-label flex flex-wrap items-center justify-between gap-2 text-xs text-[#4d4650]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-bold text-[#7a3fb8]">
                      Rujukan {receipt.referenceId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{receipt.alias}</span>
                    <span aria-hidden="true">·</span>
                    <span>{receipt.topik}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyRef(receipt.referenceId)}
                    className="cursor-pointer rounded-full border border-[#8440c6]/35 bg-white/80 px-3 py-1 text-[11px] font-bold text-[#5e2794] transition hover:bg-white"
                  >
                    {copiedRef ? 'Kode disalin' : 'Salin kode'}
                  </button>
                </div>
                <p className="m-0 leading-relaxed">{receipt.message}</p>
                {emailNotice && (
                  <p
                    data-testid="email-delivery-note"
                    className={`m-0 rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                      emailNotice.status === 'sent'
                        ? 'border-[#168f46]/35 bg-[#e7faee]/80 text-[#135c31]'
                        : 'border-[#8440c6]/30 bg-white/75 text-[#3a2055]'
                    }`}
                  >
                    {emailNotice.status === 'sent' ? (
                      <>
                        <strong>Email otomatis terkirim</strong> ke posko{' '}
                        <span className="font-mono-label font-bold">
                          {emailNotice.recipient}
                        </span>
                        .
                      </>
                    ) : (
                      <>
                        Tujuan email posko:{' '}
                        <span className="font-mono-label font-bold">
                          {emailNotice.recipient}
                        </span>{' '}
                        (otomatis aktif begitu kredensial SMTP/email di server
                        diatur; atau klik tombol Email di bawah untuk kirim
                        langsung sekarang).
                      </>
                    )}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <a
                    href={waReceiptHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#a8f5c4]/80 bg-gradient-to-b from-[#25cc64] via-[#1aa24d] to-[#127f3b] px-4 text-xs font-bold text-white no-underline shadow-[0_8px_18px_-6px_rgba(14,122,55,0.5)] transition hover:brightness-105"
                  >
                    <span>Kirim Ringkasan ke WhatsApp Hotline</span>
                    <svg className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <use href="#arr" />
                    </svg>
                  </a>
                  <a
                    href={mailtoReceiptHref}
                    className="btn-3d-glass-lavender inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-bold text-[#2b1047] no-underline"
                  >
                    <span className="relative z-10">Kirim via Email Posko</span>
                    <svg
                      className="relative z-10 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    >
                      <use href="#arr" />
                    </svg>
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Pertanyaan Umum (FAQ) */}
      <section
        id="faq"
        className="mx-auto max-w-[1240px] px-4 pb-16 pt-2 sm:px-6 lg:px-8"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div className="relative">
            <FairyDustCanvas
              className="absolute -inset-x-6 -inset-y-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
              density={14}
            />
            <h2 className="font-display wash-heading wash-heading-violet text-[clamp(36px,4.6vw,56px)] text-[#141414]">
              Pertanyaan umum
            </h2>
          </div>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -inset-y-3 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_25%_40%,rgba(195,145,236,0.36),transparent_58%),radial-gradient(ellipse_at_78%_60%,rgba(242,168,214,0.32),transparent_58%)] blur-2xl"
          />
          <div className="liquid-glass divide-y divide-white/70 rounded-2xl px-6 py-2 sm:px-7">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.question} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-3.5 text-left text-[17px] font-semibold text-[#141414] transition-colors hover:text-[#7a3fb8]"
                  >
                    <span>{item.question}</span>
                    <span
                      className="shrink-0 text-2xl font-normal leading-none text-[#7a3fb8]"
                      aria-hidden="true"
                    >
                      {isOpen ? '–' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="m-0 max-w-[72ch] pb-4 text-[15.5px] leading-[1.6] text-[#2f2737]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
