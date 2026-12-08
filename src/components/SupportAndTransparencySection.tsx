import React, { useEffect, useState } from 'react';
import {
  BASE_DONATION_TOTAL,
  BASE_SUPPORTER_COUNT,
  DONATION_PROGRAMS,
  DONATION_TARGET_AMOUNT,
  type DonationPledgeRecord,
  type DonationProgram,
} from '../utils/caseStore';
import { buildWhatsAppChatUrl } from '../utils/whatsapp';
import { FairyDustCanvas } from './WatercolorEffects';

interface SupportAndTransparencySectionProps {
  lang: 'id' | 'en';
}

const FUND_ALLOCATIONS = [
  {
    labelId: 'Pendampingan Hukum & Paralegal',
    labelEn: 'Legal Aid & Paralegal Accompaniment',
    percent: 45,
    detailId: 'Biaya operasional pendampingan BAP, advokasi litigasi, dan rujukan LBH lintas kota.',
    detailEn: 'BAP accompaniment, litigation support, and nationwide legal-aid coordination.',
  },
  {
    labelId: 'Rumah Aman & Tanggap Darurat',
    labelEn: 'Safe Shelter & Emergency Relief',
    percent: 25,
    detailId: 'Evakuasi aman 24 jam, hunian singgah sementara, dan kebutuhan dasar penyintas.',
    detailEn: '24/7 safe relocation, temporary shelter stays, and immediate survivor essentials.',
  },
  {
    labelId: 'Konseling Psikososial & Visum',
    labelEn: 'Trauma Counseling & Medical Visum',
    percent: 20,
    detailId: 'Sesi psikolog afirmatif, biaya visum medis, dan kelompok dukungan sebaya.',
    detailEn: 'Affirmative trauma counseling, medical visum documentation, and peer support.',
  },
  {
    labelId: 'Penyuluhan Hak & Koperasi Karya',
    labelEn: 'Rights Education & Creative Livelihoods',
    percent: 10,
    detailId: 'Pelatihan paralegal komunitas, terapi seni J.E.L.I.T.A, dan solidaritas ekonomi.',
    detailEn: 'Community paralegal workshops, J.E.L.I.T.A art therapy, and solidarity livelihoods.',
  },
] as const;

const OFFICIAL_PARTNERS = [
  {
    name: 'Yayasan Transpuan Yogyakarta',
    role: 'Mitra Rumah Aman & Koperasi Komunitas',
  },
  {
    name: 'Jejaring Paralegal & LBH Daerah',
    role: '14 Simpul Bantuan Hukum Nasional',
  },
  {
    name: 'Klinik Kesehatan Ramah & Afirmatif',
    role: 'Rujukan Visum & Pemulihan Medis',
  },
  {
    name: 'Koalisi Psikolog Trauma-Informed',
    role: 'Konseling Rahasia & Dukungan Sebaya',
  },
] as const;

const PRESET_AMOUNTS = [50_000, 100_000, 250_000, 500_000] as const;

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function SupportAndTransparencySection({
  lang,
}: SupportAndTransparencySectionProps) {
  const [totalAmount, setTotalAmount] = useState<number>(BASE_DONATION_TOTAL);
  const [supporterCount, setSupporterCount] = useState<number>(
    BASE_SUPPORTER_COUNT
  );
  const [targetAmount, setTargetAmount] = useState<number>(
    DONATION_TARGET_AMOUNT
  );
  const [recentPledges, setRecentPledges] = useState<DonationPledgeRecord[]>([]);

  const [selectedAmount, setSelectedAmount] = useState<number>(100_000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [program, setProgram] = useState<DonationProgram>(DONATION_PROGRAMS[0]);
  const [donorAlias, setDonorAlias] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedPledge, setConfirmedPledge] =
    useState<DonationPledgeRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/donations/summary')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.totalAmount === 'number') {
          setTotalAmount(data.totalAmount);
        }
        if (typeof data.supporterCount === 'number') {
          setSupporterCount(data.supporterCount);
        }
        if (typeof data.targetAmount === 'number') {
          setTargetAmount(data.targetAmount);
        }
        if (Array.isArray(data.recentPledges)) {
          setRecentPledges(data.recentPledges as DonationPledgeRecord[]);
        }
      })
      .catch(() => {
        // Keep baseline summary if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const effectiveAmount = customAmount.trim()
    ? Number(customAmount.replace(/[^0-9]/g, ''))
    : selectedAmount;

  const progressPct = Math.min(
    100,
    Math.round((totalAmount / Math.max(1, targetAmount)) * 100)
  );

  const handlePledgeSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 10_000) {
      setErrorMsg(
        lang === 'en'
          ? 'Minimum solidarity pledge is Rp 10.000.'
          : 'Nominal dukungan minimal Rp 10.000.'
      );
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/donations/pledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          donorAlias,
          program,
          amount: effectiveAmount,
          note,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.pledge) {
        setErrorMsg(data?.error || 'Gagal mencatat dukungan.');
        return;
      }

      setConfirmedPledge(data.pledge as DonationPledgeRecord);
      if (data.summary) {
        setTotalAmount(data.summary.totalAmount);
        setSupporterCount(data.summary.supporterCount);
        setRecentPledges(data.summary.recentPledges ?? []);
      }
      setDonorAlias('');
      setNote('');
      setCustomAmount('');
    } catch {
      setErrorMsg(
        'Koneksi sedang terkendala. Anda dapat langsung konfirmasi dukungan lewat WhatsApp 0821-3719-2562.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const waDonateHref = buildWhatsAppChatUrl(
    confirmedPledge
      ? `Halo Posko, saya ingin mengonfirmasi dukungan solidaritas (${confirmedPledge.id}): ${formatRupiah(confirmedPledge.amount)} untuk program "${confirmedPledge.program}".`
      : `Halo Posko, saya ingin berdonasi ${formatRupiah(Math.max(10_000, effectiveAmount || 100_000))} untuk program "${program}".`,
    confirmedPledge?.donorAlias || donorAlias || undefined
  );

  return (
    <section
      id="dukung"
      className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="font-mono-label text-[#7a3fb8]">
            {lang === 'en'
              ? 'TRANSPARENCY & DIRECT SOLIDARITY'
              : 'TRANSPARANSI & DUKUNGAN LANGSUNG'}
            <span
              className="mt-2.5 block h-[2px] w-9 bg-current"
              aria-hidden="true"
            />
          </div>
          <div className="relative mt-3">
            <FairyDustCanvas
              className="absolute -inset-x-6 -inset-y-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
              density={14}
            />
            <h2 className="font-display wash-heading wash-heading-violet mb-0 text-[clamp(34px,4.4vw,54px)] text-[#141414]">
              {lang === 'en'
                ? 'Transparent impact. Sustain the safe space.'
                : 'Dana transparan, solidaritas yang nyata.'}
            </h2>
          </div>
        </div>
        <p className="m-0 max-w-[46ch] text-[15px] leading-[1.6] text-[#4d4650]">
          {lang === 'en'
            ? 'Every contribution funds free legal accompaniment, emergency safe housing, and trauma-informed care across Indonesia.'
            : 'Setiap dukungan langsung menggerakkan layanan bantuan hukum gratis, rumah aman darurat, dan konseling pemulihan tanpa stigma di seluruh Indonesia.'}
        </p>
      </div>

      <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.02fr_1fr]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-5 -inset-y-4 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_22%_32%,rgba(195,145,236,0.40),transparent_56%),radial-gradient(ellipse_at_78%_28%,rgba(242,168,214,0.38),transparent_56%),radial-gradient(ellipse_at_54%_82%,rgba(167,118,228,0.32),transparent_58%)] blur-2xl"
        />
        {/* Left: 2026 Fund Allocation + Official Partner Network */}
        <div className="flex flex-col gap-6">
          <div className="liquid-glass rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/65 pb-3">
              <h3 className="m-0 text-lg font-bold text-[#141414]">
                {lang === 'en'
                  ? '2026 Solidarity Fund Allocation'
                  : 'Alokasi Dana Solidaritas 2026'}
              </h3>
              <span className="font-mono-label text-[11px] font-bold uppercase tracking-[0.05em] text-[#7a3fb8]">
                100% Terverifikasi Komunitas
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {FUND_ALLOCATIONS.map((item) => (
                <div key={item.labelId}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14.5px] font-semibold text-[#141414]">
                      {lang === 'en' ? item.labelEn : item.labelId}
                    </span>
                    <span className="font-mono-label text-xs font-bold text-[#7a3fb8] tabular-nums">
                      {item.percent}%
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#e9dbf4]/80"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#9b5de5] via-[#b87ef0] to-[#d993e8]"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <p className="mb-0 mt-1 text-[13px] leading-snug text-[#352c3d]">
                    {lang === 'en' ? item.detailEn : item.detailId}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="liquid-glass rounded-2xl p-6">
            <div className="font-mono-label mb-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
              {lang === 'en'
                ? 'OFFICIAL PARTNER NETWORKS'
                : 'JEJARING MITRA RESMI'}
            </div>
            <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
              {OFFICIAL_PARTNERS.map((partner) => (
                <li
                  key={partner.name}
                  className="rounded-xl border-[1.5px] border-white/88 bg-white/58 px-4 py-3 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.92),0_8px_18px_-12px_rgba(68,28,120,0.2)]"
                >
                  <div className="text-[14px] font-bold text-[#141414]">
                    {partner.name}
                  </div>
                  <div className="mt-0.5 text-[12.5px] leading-snug text-[#352c3d]">
                    {partner.role}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Live Donation Progress & Direct Support Pledge Box */}
        <div className="liquid-glass flex flex-col justify-between rounded-2xl border-t-4 border-t-[#8440c6]/85 p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono-label text-[11px] font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
                {lang === 'en'
                  ? 'LIVE COMMUNITY SOLIDARITY FUND'
                  : 'DANA SOLIDARITAS KOMUNITAS'}
              </span>
              <span
                data-testid="donation-supporter-count"
                className="text-xs font-semibold text-[#4d4650] tabular-nums"
              >
                {supporterCount}{' '}
                {lang === 'en' ? 'supporters' : 'pendukung bergabung'}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <div
                data-testid="donation-total-amount"
                className="font-display text-[clamp(30px,3.6vw,44px)] leading-none text-[#141414] tabular-nums"
              >
                {formatRupiah(totalAmount)}
              </div>
              <span className="text-xs font-medium text-[#4d4650] tabular-nums">
                Target {formatRupiah(targetAmount)} ({progressPct}%)
              </span>
            </div>

            <div
              className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#e9dbf4]/90"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progres dana solidaritas komunitas"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7a3fb8] via-[#a765e8] to-[#df8ee8] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <form onSubmit={handlePledgeSubmit} className="mt-5 space-y-4">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.04em] text-[#3d3444]">
                  {lang === 'en' ? 'Select Support Amount' : 'Pilih Nominal Dukungan'}
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PRESET_AMOUNTS.map((amt) => {
                    const isSelected = !customAmount.trim() && selectedAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          setCustomAmount('');
                          setErrorMsg(null);
                        }}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-2.5 text-xs font-bold tabular-nums transition ${
                          isSelected
                            ? 'border-[#7a3fb8] bg-[#ead6f8]/90 text-[#4a1d7c] shadow-sm'
                            : 'border-white/80 bg-white/60 text-[#141414] hover:bg-white/85'
                        }`}
                      >
                        {formatRupiah(amt)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-semibold text-[#141414]">
                  <span>Nominal lain (Rp, opsional)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value.replace(/[^0-9]/g, ''));
                      setErrorMsg(null);
                    }}
                    placeholder="Misal: 150000"
                    className="liquid-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-normal text-[#141414]"
                  />
                </label>

                <label className="grid gap-1 text-xs font-semibold text-[#141414]">
                  <span>Nama / Samaran (boleh anonim)</span>
                  <input
                    type="text"
                    autoComplete="off"
                    value={donorAlias}
                    onChange={(e) => setDonorAlias(e.target.value)}
                    placeholder="Sahabat Solidaritas"
                    className="liquid-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-normal text-[#141414]"
                  />
                </label>
              </div>

              <label className="grid gap-1 text-xs font-semibold text-[#141414]">
                <span>Fokus Program</span>
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value as DonationProgram)}
                  className="liquid-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-normal text-[#141414]"
                >
                  {DONATION_PROGRAMS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-xs font-semibold text-[#141414]">
                <span>Pesan dukungan singkat (opsional)</span>
                <input
                  type="text"
                  autoComplete="off"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tetap semangat dan aman selalu..."
                  className="liquid-input min-h-[42px] w-full rounded-xl px-3 py-2 text-sm font-normal text-[#141414]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-3d-glass-lavender font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full px-5 text-[16px] tracking-[0.02em] text-[#260d40] disabled:opacity-60"
                >
                  <span className="relative z-10">
                    {submitting
                      ? 'Mencatat...'
                      : lang === 'en'
                      ? 'Record Solidarity Pledge'
                      : 'Catat Dukungan Sekarang'}
                  </span>
                  <svg
                    className="relative z-10 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <use href="#arr" />
                  </svg>
                </button>

                <a
                  href={waDonateHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#a8f5c4]/75 bg-gradient-to-b from-[#25cc64] via-[#1aa24d] to-[#127f3b] px-4 text-xs font-bold text-white no-underline shadow-[0_8px_18px_-6px_rgba(14,122,55,0.5)] transition hover:brightness-105"
                >
                  <span>Konfirmasi via WA</span>
                  <svg className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                    <use href="#arr" />
                  </svg>
                </a>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="m-0 rounded-xl border border-[#b4232a]/35 bg-[#fdf2f2] px-3.5 py-2.5 text-xs text-[#8a1a20]"
                >
                  {errorMsg}
                </p>
              )}

              {confirmedPledge && (
                <div
                  role="status"
                  data-testid="donation-pledge-confirmation"
                  className="space-y-1.5 rounded-xl border border-[#c391ec] bg-[#ead6f8]/70 p-3.5 text-xs text-[#141414]"
                >
                  <div className="font-mono-label font-bold text-[#6b2ea8]">
                    Terima kasih, {confirmedPledge.donorAlias}! · Kode {confirmedPledge.id}
                  </div>
                  <p className="m-0 leading-relaxed">
                    Komitmen dukungan sebesar{' '}
                    <strong>{formatRupiah(confirmedPledge.amount)}</strong> untuk{' '}
                    <strong>{confirmedPledge.program}</strong> telah tercatat. Klik{' '}
                    <strong>Konfirmasi via WA</strong> untuk info rekening resmi posko.
                  </p>
                </div>
              )}
            </form>
          </div>

          {recentPledges.length > 0 && (
            <div className="mt-5 border-t border-white/65 pt-4">
              <div className="font-mono-label mb-2 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
                DUKUNGAN TERBARU
              </div>
              <ul className="m-0 list-none space-y-1.5 p-0 text-xs text-[#3a3140]">
                {recentPledges.slice(0, 3).map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/85 bg-white/60 px-3 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                  >
                    <span>
                      <strong className="text-[#141414]">{item.donorAlias}</strong> ·{' '}
                      {item.program}
                    </span>
                    <span className="font-mono-label font-bold text-[#6b2ea8] tabular-nums">
                      {formatRupiah(item.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
