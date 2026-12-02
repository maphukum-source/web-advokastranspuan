import React, { useEffect, useState } from 'react';
import { FAQ_ITEMS } from '../data/advocacyContent';
import {
  HELP_TOPICS,
  buildSubmissionSummary,
  validateHelpRequest,
  type HelpSubmissionReceipt,
  type HelpTopic,
} from '../utils/advocacy';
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<HelpSubmissionReceipt | null>(null);
  const [draftTransferred, setDraftTransferred] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    setTopik(selectedTopic);
  }, [selectedTopic]);

  useEffect(() => {
    if (prefillDraft && prefillDraft.text.trim()) {
      setCerita(prefillDraft.text);
      setDraftTransferred(true);
    }
  }, [prefillDraft]);

  const handleSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const values = { nama, topik, kontak, cerita, darurat };
    const validation = validateHelpRequest(values);
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Mohon lengkapi informasi kontak aman Anda.');
      setReceipt(null);
      return;
    }
    setErrorMsg(null);
    setReceipt(buildSubmissionSummary(values));
  };

  const handleClearForm = () => {
    setNama('');
    setKontak('');
    setCerita('');
    setDarurat(false);
    setErrorMsg(null);
    setReceipt(null);
    setDraftTransferred(false);
  };

  return (
    <>
      {/* Penyuluhan & Pemulihan (Dark Band) */}
      <section
        id="kegiatan"
        className="dark-edge mt-8 bg-[#0d0c0e] py-14 text-[#f4eef6] sm:py-18 lg:py-20"
      >
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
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

          <svg
            className="mx-auto w-full max-w-[520px] lg:ml-auto lg:mr-0"
            viewBox="0 0 400 300"
            role="img"
            aria-label="Ilustrasi cat air tangan-tangan terangkat bersama di bawah hati yang bercahaya"
          >
            <defs>
              <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#f7c6e4" />
                <stop offset="1" stopColor="#c391ec" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heartHalo">
                <stop offset="0" stopColor="#ffb3dd" stopOpacity="0.95" />
                <stop offset="0.45" stopColor="#ff6fb5" stopOpacity="0.45" />
                <stop offset="1" stopColor="#ff6fb5" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g filter="url(#paint)">
              <circle cx="200" cy="140" r="130" fill="url(#sunGlow)" opacity="0.7" />
              <ellipse cx="200" cy="150" rx="170" ry="90" fill="#7d5aa8" opacity="0.25" />
            </g>
            <g filter="url(#paint)" strokeLinecap="round" fill="none">
              <g strokeWidth="26">
                <path d="M90 300 L110 190" stroke="#e7b9a0" />
                <path d="M160 300 L165 165" stroke="#8a5a44" />
                <path d="M235 300 L238 150" stroke="#f0c9b5" />
                <path d="M310 300 L292 180" stroke="#b07a5e" />
              </g>
            </g>
            <g filter="url(#paint)">
              <ellipse cx="111" cy="178" rx="20" ry="24" fill="#e7b9a0" />
              <ellipse cx="165" cy="152" rx="21" ry="25" fill="#8a5a44" />
              <ellipse cx="238" cy="137" rx="21" ry="25" fill="#f0c9b5" />
              <ellipse cx="292" cy="168" rx="20" ry="24" fill="#b07a5e" />
              <path
                d="M60 300 Q 110 250 140 300Z M130 300 Q165 245 200 300Z M205 300 Q240 240 270 300Z M265 300 Q300 250 340 300Z"
                fill="#c391ec"
                opacity="0.85"
              />
            </g>
            <g className="lglow">
              <circle className="halo" cx="200" cy="80" r="62" fill="url(#heartHalo)" />
              <path
                className="lheart"
                d="M200 70 c -10 -14 -32 -4 -22 14 l22 20 22 -20 c10 -18 -12 -28 -22 -14z"
                fill="#ff8cc8"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <g fill="#fff">
                <path
                  className="tw"
                  style={{ '--t': '0s' } as React.CSSProperties}
                  transform="translate(160 52)"
                  d="M0 -9 L2.2 -2.2 9 0 2.2 2.2 0 9 -2.2 2.2 -9 0 -2.2 -2.2Z"
                />
                <path
                  className="tw"
                  style={{ '--t': '0.5s' } as React.CSSProperties}
                  transform="translate(242 60) scale(0.8)"
                  d="M0 -9 L2.2 -2.2 9 0 2.2 2.2 0 9 -2.2 2.2 -9 0 -2.2 -2.2Z"
                />
                <path
                  className="tw"
                  style={{ '--t': '0.9s' } as React.CSSProperties}
                  transform="translate(232 108) scale(0.6)"
                  d="M0 -9 L2.2 -2.2 9 0 2.2 2.2 0 9 -2.2 2.2 -9 0 -2.2 -2.2Z"
                />
                <path
                  className="tw"
                  style={{ '--t': '1.3s' } as React.CSSProperties}
                  transform="translate(166 104) scale(0.7)"
                  d="M0 -9 L2.2 -2.2 9 0 2.2 2.2 0 9 -2.2 2.2 -9 0 -2.2 -2.2Z"
                />
              </g>
            </g>
          </svg>
        </div>
      </section>

      {/* Ajukan Bantuan Form */}
      <section
        id="bantuan"
        className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr]">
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
              <p className="mb-3.5 mt-1 text-[13.5px] leading-relaxed text-[#3d3444]">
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
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="liquid-glass grid gap-4 rounded-2xl border-t-4 border-t-[#8440c6]/85 p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/60 pb-3">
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
                className="liquid-btn-lav font-display inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[17px] tracking-[0.03em] text-[#141414]"
              >
                <span className="relative z-10">Kirim permintaan</span>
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
                className="space-y-2.5 rounded border border-[#c391ec] bg-[#ead6f8]/65 p-4 text-sm text-[#141414]"
              >
                {receipt.emergencyBanner && (
                  <p className="m-0 rounded bg-[#b4232a] px-3 py-2 font-semibold text-white">
                    Prioritas darurat: {receipt.emergencyBanner}
                  </p>
                )}
                <div className="font-mono-label flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4d4650]">
                  <span className="font-bold text-[#7a3fb8]">
                    Rujukan {receipt.referenceId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{receipt.alias}</span>
                  <span aria-hidden="true">·</span>
                  <span>{receipt.topik}</span>
                </div>
                <p className="m-0 leading-relaxed">{receipt.message}</p>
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

        <div className="liquid-glass divide-y divide-white/60 rounded-2xl px-6 py-2 sm:px-7">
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
                  <p className="m-0 max-w-[72ch] pb-4 text-[15.5px] leading-[1.6] text-[#3a3140]">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
