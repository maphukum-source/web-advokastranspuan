import { useMemo, useState } from 'react';
import type { HelpTopic } from '../utils/advocacy';
import {
  ACCOMPANIMENT_STAGES,
  DIRECTORY_CATEGORIES,
  DIRECTORY_REGIONS,
  EVIDENCE_OPTIONS,
  SAFE_DIRECTORY,
  TRIAGE_SCENARIOS,
  TRUST_COMMITMENTS,
  buildChronologyReport,
  filterSafeDirectory,
  type ChronologyInput,
  type DirectoryCategory,
  type DirectoryRegion,
  type TriageScenarioId,
} from '../utils/toolkit';
import { buildWhatsAppChatUrl } from '../utils/whatsapp';
import { FairyDustCanvas } from './WatercolorEffects';

type WorkbenchTab = 'triage' | 'chronology' | 'directory';

interface SafetyToolkitSectionProps {
  chronology: ChronologyInput;
  onChronologyChange: (next: ChronologyInput) => void;
  onAskInChat: (prompt: string) => void;
  onJumpToHelpWithDraft: (topic: HelpTopic, draftText?: string) => void;
}

export function SafetyToolkitSection({
  chronology,
  onChronologyChange,
  onAskInChat,
  onJumpToHelpWithDraft,
}: SafetyToolkitSectionProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('triage');
  const [selectedScenarioId, setSelectedScenarioId] =
    useState<TriageScenarioId>('kekerasan');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Directory filters
  const [regionFilter, setRegionFilter] = useState<DirectoryRegion>('Semua');
  const [categoryFilter, setCategoryFilter] =
    useState<DirectoryCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Chronology feedback
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const activeScenario = useMemo(
    () =>
      TRIAGE_SCENARIOS.find((s) => s.id === selectedScenarioId) ??
      TRIAGE_SCENARIOS[0],
    [selectedScenarioId]
  );

  const completedStepCount = activeScenario.steps.filter(
    (_, idx) => checkedSteps[`${activeScenario.id}-${idx}`]
  ).length;

  const filteredDirectory = useMemo(
    () =>
      filterSafeDirectory(
        SAFE_DIRECTORY,
        regionFilter,
        categoryFilter,
        searchQuery
      ),
    [regionFilter, categoryFilter, searchQuery]
  );

  const chronologyPreview = useMemo(
    () => buildChronologyReport(chronology),
    [chronology]
  );

  const hasChronologyContent = Boolean(
    chronology.alias.trim() ||
      chronology.tanggalWaktu.trim() ||
      chronology.lokasi.trim() ||
      chronology.pihakTerkait.trim() ||
      chronology.kronologi.trim() ||
      chronology.bukti.length > 0
  );

  const toggleStep = (scenarioId: string, idx: number) => {
    const key = `${scenarioId}-${idx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleEvidence = (label: string) => {
    const exists = chronology.bukti.includes(label);
    const nextBukti = exists
      ? chronology.bukti.filter((item) => item !== label)
      : [...chronology.bukti, label];
    onChronologyChange({ ...chronology, bukti: nextBukti });
  };

  const handleDownloadChronology = () => {
    const blob = new Blob([chronologyPreview], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'catatan-kronologi-aman.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadNotice(
      'Draf kronologi berhasil diunduh ke perangkat Anda (tanpa disimpan di server).'
    );
    window.setTimeout(() => setDownloadNotice(null), 5000);
  };

  const handleClearChronology = () => {
    onChronologyChange({
      alias: '',
      tanggalWaktu: '',
      lokasi: '',
      pihakTerkait: '',
      kronologi: '',
      bukti: [],
    });
    setDownloadNotice('Seluruh catatan kronologi telah dihapus dari layar.');
    window.setTimeout(() => setDownloadNotice(null), 4000);
  };

  return (
    <>
      {/* Interactive Safety & Legal Rights Workbench */}
      <section
        id="panduan-interaktif"
        className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div className="relative">
            <div className="font-mono-label text-[#7a3fb8]">
              RUANG BANTU INTERAKTIF
              <span
                className="mt-2.5 block h-[2px] w-9 bg-current"
                aria-hidden="true"
              />
            </div>
            <FairyDustCanvas
              className="absolute -inset-x-6 -inset-y-4 h-[calc(100%+32px)] w-[calc(100%+48px)]"
              density={14}
            />
            <h2 className="font-display wash-heading wash-heading-violet mt-3 text-[clamp(36px,4.5vw,56px)] text-[#141414]">
              Alat bantu keselamatan &amp; hak hukum
            </h2>
          </div>
          <p className="m-0 max-w-[48ch] text-[15.5px] leading-[1.6] text-[#4d4650]">
            Gunakan panduan langkah darurat, pencatat kronologi lokal, atau
            direktori jaringan aman—semuanya berjalan langsung di perangkat Anda
            tanpa pelacak.
          </p>
        </div>

        {/* Segmented functional workspace tabs */}
        <div
          role="tablist"
          aria-label="Pilih alat bantu interaktif"
          className="liquid-glass mb-6 grid w-full grid-cols-1 gap-1.5 rounded-2xl p-1.5 sm:mb-7 sm:inline-flex sm:w-auto sm:max-w-full sm:flex-wrap sm:rounded-full"
        >
          {(
            [
              { id: 'triage', label: '01. Asesmen Situasi' },
              { id: 'chronology', label: '02. Catat Kronologi & Bukti' },
              { id: 'directory', label: '03. Direktori Jaringan Aman' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] w-full shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-left text-sm font-semibold transition-all sm:w-auto sm:rounded-full sm:text-center ${
                  active
                    ? 'liquid-btn-dark text-white'
                    : 'bg-transparent text-[#2d2433] hover:bg-white/55 hover:text-[#141414]'
                }`}
              >
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Single-elevation primary Liquid Glass workspace surface with ambient pastel refraction aura */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-5 -inset-y-4 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_16%_28%,rgba(195,145,236,0.42),transparent_56%),radial-gradient(ellipse_at_82%_72%,rgba(242,168,214,0.38),transparent_58%),radial-gradient(ellipse_at_54%_18%,rgba(174,132,236,0.3),transparent_54%)] blur-2xl"
          />
        <div className="liquid-glass rounded-2xl p-4 sm:p-8">
          {/* TAB 1: Interactive Situation Triage */}
          {activeTab === 'triage' && (
            <div className="space-y-7">
              <div>
                <p className="mb-3 text-sm font-semibold text-[#2d2436]">
                  Pilih situasi yang paling mendekati kondisi Anda saat ini:
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {TRIAGE_SCENARIOS.map((scenario, idx) => {
                    const isSelected = scenario.id === activeScenario.id;
                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        onClick={() => setSelectedScenarioId(scenario.id)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[68px] cursor-pointer flex-col justify-between rounded-xl border-[1.5px] px-4 py-3 text-left backdrop-blur-md transition ${
                          isSelected
                            ? 'border-[#8440c6]/65 bg-[#ebd5fa]/70 text-[#141414] shadow-[0_10px_24px_-12px_rgba(122,63,184,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.92)]'
                            : 'border-white/85 bg-white/48 text-[#2e2636] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.88)] hover:border-[#b98ee0]/75 hover:bg-white/74'
                        }`}
                      >
                        <span className="font-mono-label text-[11px] font-bold uppercase tracking-[0.05em] text-[#7a3fb8] tabular-nums">
                          0{idx + 1} · {scenario.urgencyLabel}
                        </span>
                        <span className="mt-1 text-[15px] font-bold leading-snug text-[#141414]">
                          {scenario.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px w-full bg-white/60" aria-hidden="true" />

              {/* 2-Column Editorial Detail View (No nested bordered cards) */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_0.95fr]">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display m-0 text-[28px] leading-[1.05] text-[#141414] sm:text-[32px]">
                      {activeScenario.title}
                    </h3>
                    <span className="font-mono-label text-xs font-semibold text-[#7a3fb8] tabular-nums">
                      {completedStepCount}/{activeScenario.steps.length} langkah
                      selesai
                    </span>
                  </div>
                  <p className="mb-5 mt-2.5 max-w-[62ch] text-[15.5px] leading-[1.6] text-[#352c3d]">
                    {activeScenario.summary}
                  </p>

                  <div className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#352c3d]">
                    Checklist langkah aman (klik untuk menandai)
                  </div>
                  <ul className="m-0 list-none divide-y divide-[#ece4ee] border-y border-[#ece4ee] p-0">
                    {activeScenario.steps.map((step, idx) => {
                      const checked = Boolean(
                        checkedSteps[`${activeScenario.id}-${idx}`]
                      );
                      return (
                        <li key={step}>
                          <label className="flex cursor-pointer items-start gap-3 py-3.5 text-[15px] leading-[1.55] text-[#141414]">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleStep(activeScenario.id, idx)
                              }
                              className="mt-1 h-5 w-5 shrink-0 accent-[#7a3fb8]"
                            />
                            <span
                              className={
                                checked
                                  ? 'text-[#6c6371] line-through'
                                  : 'text-[#141414]'
                              }
                            >
                              <strong className="font-mono-label mr-2 text-xs text-[#7a3fb8] tabular-nums">
                                0{idx + 1}.
                              </strong>
                              {step}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Right Margin Column: Legal Basis & Immediate Actions */}
                <div className="flex flex-col justify-between gap-6 border-t border-[#e6dde8] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div>
                    <div className="font-mono-label mb-3 text-xs font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
                      Dasar hukum yang melindungi Anda
                    </div>
                    <dl className="m-0 divide-y divide-[#ece4ee]">
                      {activeScenario.legalBasis.map((law) => (
                        <div key={law.title} className="py-3 first:pt-0">
                          <dt className="text-[15px] font-bold text-[#141414]">
                            {law.title}
                          </dt>
                          <dd className="m-0 mt-1 text-[14px] leading-[1.55] text-[#352c3d]">
                            {law.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="space-y-3 border-t border-[#ece4ee] pt-5">
                    {activeScenario.urgencyLevel === 'darurat' && (
                      <p className="m-0 rounded-xl border border-[#b4232a]/25 bg-[#fdf0f1]/72 px-3.5 py-2.5 text-[13.5px] font-medium text-[#8a1a20] backdrop-blur-sm">
                        Bahaya sedang berlangsung? Hubungi{' '}
                        <strong className="font-mono-label">112</strong> atau
                        hotline 24 jam{' '}
                        <strong className="font-mono-label">
                          0821-3719-2562
                        </strong>
                        .
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => onAskInChat(activeScenario.chatPrompt)}
                        className="liquid-btn-dark font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-white"
                      >
                        <svg
                          className="relative z-10 h-4 w-4 shrink-0 text-[#e1c4fb]"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 5h16v11H9l-5 4z"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                          />
                        </svg>
                        <span className="relative z-10">Tanya situasi ini di Chat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onJumpToHelpWithDraft(
                            activeScenario.recommendedTopic,
                            `Situasi: ${activeScenario.title}. Saya membutuhkan arahan dan pendampingan.`
                          )
                        }
                        className="liquid-btn-lav font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414]"
                      >
                        <span className="relative z-10">Ajukan pendampingan</span>
                        <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                          <use href="#arr" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Local Private Chronology & Evidence Builder */}
          {activeTab === 'chronology' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="space-y-4">
                <div>
                  <h3 className="font-display m-0 text-[28px] leading-tight text-[#141414]">
                    Catat kronologi &amp; bukti secara aman
                  </h3>
                  <p className="mb-0 mt-1.5 text-[14.5px] leading-relaxed text-[#4d4650]">
                    Seluruh tulisan hanya berada di memori browser Anda saat ini—tidak
                    dikirim ke server mana pun. Gunakan tombol{' '}
                    <strong className="font-semibold text-[#141414]">
                      Keluar cepat (Esc 2×)
                    </strong>{' '}
                    untuk menghapus layar seketika.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
                    <span>Nama panggilan / samaran</span>
                    <input
                      type="text"
                      autoComplete="off"
                      value={chronology.alias}
                      onChange={(e) =>
                        onChronologyChange({
                          ...chronology,
                          alias: e.target.value,
                        })
                      }
                      placeholder="Boleh dikosongkan"
                      className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[15px] font-normal text-[#141414]"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
                    <span>Tanggal &amp; perkiraan waktu</span>
                    <input
                      type="text"
                      autoComplete="off"
                      value={chronology.tanggalWaktu}
                      onChange={(e) =>
                        onChronologyChange({
                          ...chronology,
                          tanggalWaktu: e.target.value,
                        })
                      }
                      placeholder="Misal: 12 Mei 2026, sekitar 21.00 WIB"
                      className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[15px] font-normal text-[#141414]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
                    <span>Lokasi kejadian / platform digital</span>
                    <input
                      type="text"
                      autoComplete="off"
                      value={chronology.lokasi}
                      onChange={(e) =>
                        onChronologyChange({
                          ...chronology,
                          lokasi: e.target.value,
                        })
                      }
                      placeholder="Misal: Kos Kec. Tebet / WhatsApp"
                      className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[15px] font-normal text-[#141414]"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
                    <span>Pihak terkait / saksi (jika ada)</span>
                    <input
                      type="text"
                      autoComplete="off"
                      value={chronology.pihakTerkait}
                      onChange={(e) =>
                        onChronologyChange({
                          ...chronology,
                          pihakTerkait: e.target.value,
                        })
                      }
                      placeholder="Ciri, jabatan, atau nama saksi"
                      className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[15px] font-normal text-[#141414]"
                    />
                  </label>
                </div>

                <label className="grid gap-1.5 text-sm font-semibold text-[#141414]">
                  <span>Urutan kejadian singkat</span>
                  <textarea
                    rows={4}
                    value={chronology.kronologi}
                    onChange={(e) =>
                      onChronologyChange({
                        ...chronology,
                        kronologi: e.target.value,
                      })
                    }
                    placeholder="Tuliskan urutan apa yang terjadi secara faktual dari awal sampai akhir..."
                    className="liquid-input w-full resize-y rounded-xl px-3.5 py-2.5 text-[15px] font-normal text-[#141414]"
                  />
                </label>

                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-2 text-sm font-semibold text-[#141414]">
                    Checklist bukti yang sudah diamankan
                  </legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {EVIDENCE_OPTIONS.map((option) => {
                      const checked = chronology.bukti.includes(option);
                      return (
                        <label
                          key={option}
                          className="flex cursor-pointer items-start gap-2.5 py-1 text-[14px] text-[#2b2030]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleEvidence(option)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#7a3fb8]"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              {/* Right Column: Live LBH-Ready Dossier Preview & Actions */}
              <div className="flex flex-col justify-between gap-4 border-t border-[#e6dde8] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono-label text-xs font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
                      Pratinjau Draf Siap Serah LBH
                    </span>
                    <span className="text-xs text-[#4d4650]">
                      Lokal · Tanpa server
                    </span>
                  </div>
                  <pre className="m-0 max-h-[340px] overflow-auto whitespace-pre-wrap rounded-xl border-[1.5px] border-white/85 bg-white/62 p-4 font-mono text-[12.5px] leading-[1.6] text-[#1a1420] shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.9)] backdrop-blur-md">
                    {chronologyPreview}
                  </pre>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadChronology}
                      className="liquid-btn-dark font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-white"
                    >
                      <span className="relative z-10">Unduh draf (.txt)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onJumpToHelpWithDraft(
                          'Pendampingan hukum',
                          chronologyPreview
                        )
                      }
                      className="liquid-btn-lav font-display inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414]"
                    >
                      <span className="relative z-10">Pindahkan ke formulir</span>
                      <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                        <use href="#arr" />
                      </svg>
                    </button>
                    {hasChronologyContent && (
                      <button
                        type="button"
                        onClick={handleClearChronology}
                        className="liquid-btn-clear inline-flex min-h-[46px] cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-sm font-medium text-[#8a1a20]"
                      >
                        <span className="relative z-10">Hapus seketika</span>
                      </button>
                    )}
                  </div>

                  {downloadNotice && (
                    <p
                      role="status"
                      className="m-0 text-sm font-medium text-[#4a1d7c]"
                    >
                      {downloadNotice}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Safe Support Network Directory */}
          {activeTab === 'directory' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="font-display m-0 text-[28px] leading-tight text-[#141414]">
                    Direktori jaringan bantuan ramah &amp; aman
                  </h3>
                  <p className="mb-0 mt-1 text-[14.5px] text-[#4d4650]">
                    Saring berdasarkan wilayah atau jenis layanan untuk meminta
                    rujukan langsung bersama tim pendamping.
                  </p>
                </div>
                <div className="font-mono-label text-xs font-semibold text-[#7a3fb8] tabular-nums">
                  Menampilkan {filteredDirectory.length} dari{' '}
                  {SAFE_DIRECTORY.length} simpul layanan
                </div>
              </div>

              {/* Functional Filter Controls */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr_1fr]">
                <label className="grid gap-1 text-xs font-semibold uppercase tracking-[0.04em] text-[#3d3444]">
                  <span>Cari layanan / kata kunci</span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Misal: visum, paralegal, rumah singgah..."
                    className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[14.5px] font-normal text-[#141414]"
                  />
                </label>

                <label className="grid gap-1 text-xs font-semibold uppercase tracking-[0.04em] text-[#3d3444]">
                  <span>Wilayah</span>
                  <select
                    value={regionFilter}
                    onChange={(e) =>
                      setRegionFilter(e.target.value as DirectoryRegion)
                    }
                    className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[14.5px] font-normal text-[#141414]"
                  >
                    {DIRECTORY_REGIONS.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1 text-xs font-semibold uppercase tracking-[0.04em] text-[#3d3444]">
                  <span>Jenis layanan</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as DirectoryCategory)
                    }
                    className="liquid-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-[14.5px] font-normal text-[#141414]"
                  >
                    {DIRECTORY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Clean editorial rows with hairline dividers (zero pill clutter) */}
              {filteredDirectory.length === 0 ? (
                <div className="border-y border-[#e6dde8] py-8 text-center">
                  <p className="m-0 text-[15px] text-[#4d4650]">
                    Tidak ada simpul layanan yang cocok dengan filter tersebut.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRegionFilter('Semua');
                      setCategoryFilter('Semua');
                      setSearchQuery('');
                    }}
                    className="mt-3 min-h-[40px] cursor-pointer rounded border border-[#d9d0d6] bg-white px-4 text-sm font-semibold text-[#7a3fb8] hover:bg-[#f5ecfa]"
                  >
                    Tampilkan semua wilayah
                  </button>
                </div>
              ) : (
                <ul className="m-0 list-none divide-y divide-[#e6dde8] border-y border-[#e6dde8] p-0">
                  {filteredDirectory.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center"
                    >
                      <div className="space-y-1">
                        <div className="font-mono-label flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-semibold text-[#7a3fb8]">
                          <span>{item.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-normal text-[#4d4650]">
                            {item.hours}
                          </span>
                        </div>
                        <h4 className="m-0 text-[17.5px] font-bold text-[#141414]">
                          {item.name}
                        </h4>
                        <p className="m-0 max-w-[66ch] text-[14.5px] leading-[1.55] text-[#4d4650]">
                          {item.description}
                        </p>
                        <div className="pt-0.5 text-[13px] text-[#4d4650]">
                          <strong className="font-semibold text-[#141414]">
                            Akses:
                          </strong>{' '}
                          {item.accessNote} · {item.contactLabel}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                        <a
                          href={buildWhatsAppChatUrl(
                            `Halo Posko, saya membutuhkan koordinasi rujukan ke ${item.name} (${item.region} — ${item.category}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Chat WhatsApp koordinasi ${item.name}`}
                          className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#a8f5c4]/75 bg-gradient-to-b from-[#25cc64] via-[#1aa24d] to-[#127f3b] px-3.5 text-xs font-bold text-white no-underline shadow-[0_8px_18px_-6px_rgba(14,122,55,0.48)] transition hover:brightness-105"
                        >
                          <span>Chat WA</span>
                          <svg className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                            <use href="#arr" />
                          </svg>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToHelpWithDraft(
                              item.recommendedTopic,
                              `Mohon rujukan ke: ${item.name} (${item.region} — ${item.category}).`
                            )
                          }
                          className="liquid-btn-clear inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-[#141414]"
                        >
                          <span className="relative z-10">Minta rujukan</span>
                          <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                            <use href="#arr" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        </div>
      </section>

      {/* Dark Plum 4-Stage Visual Accompaniment Process & Trust Commitments with Smoked Liquid Glass */}
      <section
        id="alur-pendampingan"
        className="dark-edge relative overflow-hidden bg-gradient-to-b from-[#0d0c0e] via-[#15101b] to-[#1a1420] py-14 text-[#f4eef6] sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_28%,rgba(195,145,236,0.22),transparent_52%),radial-gradient(ellipse_at_82%_68%,rgba(242,150,210,0.16),transparent_55%)]"
        />
        <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="font-mono-label text-[#d6a8f2]">
                ALUR PENDAMPINGAN
                <span
                  className="mt-2.5 block h-[2px] w-9 bg-current"
                  aria-hidden="true"
                />
              </div>
              <h2 className="font-display mb-0 mt-3 text-[clamp(34px,4.2vw,52px)] leading-[0.98] text-white">
                Apa yang terjadi setelah Anda menghubungi kami?
              </h2>
            </div>
            <p className="m-0 max-w-[46ch] text-[15px] leading-[1.6] text-[#d5cadc]">
              Setiap langkah dijalankan atas persetujuan Anda—tanpa paksaan
              melapor dan selalu mendahulukan keselamatan.
            </p>
          </div>

          {/* 4-Stage Liquid Glass Timeline */}
          <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {ACCOMPANIMENT_STAGES.map((stage) => (
              <li
                key={stage.step}
                className="liquid-glass-dark flex flex-col rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[34px] leading-none text-[#d7adf7] tabular-nums">
                    {stage.step}
                  </span>
                  <span className="font-mono-label whitespace-nowrap text-[11px] uppercase tracking-[0.05em] text-[#cfc3d9]">
                    {stage.timing}
                  </span>
                </div>
                <h3 className="mt-3 text-[19px] font-bold text-white">
                  {stage.title}
                </h3>
                <p className="mb-0 mt-1.5 text-[14.5px] leading-[1.6] text-[#dbd1e2]">
                  {stage.detail}
                </p>
              </li>
            ))}
          </ol>

          {/* Factual Operational Commitments Strip */}
          <div className="liquid-glass-dark mt-8 grid grid-cols-2 gap-6 rounded-2xl p-6 lg:grid-cols-4">
            {TRUST_COMMITMENTS.map((item) => (
              <div key={item.value}>
                <div className="font-display text-[clamp(26px,2.8vw,36px)] leading-none text-[#f1c7eb] tabular-nums">
                  {item.value}
                </div>
                <p className="mb-0 mt-2 text-[13.5px] leading-snug text-[#dbd1e2]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
