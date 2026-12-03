import { HELP_TOPICS, type HelpTopic } from './advocacy.ts';

export type CaseStatusCode = 'diterima' | 'verifikasi' | 'didampingi';

export interface StoredHelpCase {
  referenceId: string;
  alias: string;
  topik: HelpTopic;
  kontak: string;
  cerita: string;
  darurat: boolean;
  status: CaseStatusCode;
  createdAt: string;
}

/**
 * Privacy-safe public projection returned when checking a reference code.
 * Intentionally omits private contact details (`kontak`) and testimony (`cerita`).
 */
export interface PublicHelpCaseStatus {
  referenceId: string;
  alias: string;
  topik: HelpTopic;
  darurat: boolean;
  status: CaseStatusCode;
  statusLabel: string;
  createdAt: string;
  timeline: { label: string; done: boolean; active: boolean }[];
}

export interface DonationPledgeRecord {
  id: string;
  donorAlias: string;
  amount: number;
  program: string;
  createdAt: string;
}

export interface DonationSummaryResponse {
  totalAmount: number;
  supporterCount: number;
  targetAmount: number;
  recentPledges: DonationPledgeRecord[];
}

export const DONATION_PROGRAMS = [
  'Dana Darurat & Rumah Aman',
  'Pendampingan Hukum Gratis',
  'Konseling & Pemulihan Psikologis',
  'Dana Umum Gerakan',
] as const;

export type DonationProgram = (typeof DONATION_PROGRAMS)[number];

export const BASE_DONATION_TOTAL = 42850000;
export const BASE_SUPPORTER_COUNT = 118;
export const DONATION_TARGET_AMOUNT = 75000000;

const REF_ID_PATTERN = /^ADV-[A-Z0-9]{5,10}$/;

export function normalizeReferenceId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase();
  return REF_ID_PATTERN.test(cleaned) ? cleaned : null;
}

export function sanitizeHelpCaseInput(body: unknown): {
  valid: boolean;
  error?: string;
  data?: {
    nama: string;
    topik: HelpTopic;
    kontak: string;
    cerita: string;
    darurat: boolean;
  };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Data formulir tidak valid.' };
  }
  const rec = body as Record<string, unknown>;
  const nama = typeof rec.nama === 'string' ? rec.nama.trim().slice(0, 80) : '';
  const kontak = typeof rec.kontak === 'string' ? rec.kontak.trim().slice(0, 160) : '';
  const cerita = typeof rec.cerita === 'string' ? rec.cerita.trim().slice(0, 2500) : '';
  const darurat = Boolean(rec.darurat);
  const rawTopik = typeof rec.topik === 'string' ? rec.topik.trim() : '';
  const topik: HelpTopic = (HELP_TOPICS as readonly string[]).includes(rawTopik)
    ? (rawTopik as HelpTopic)
    : HELP_TOPICS[0];

  if (!kontak || kontak.length < 4) {
    return {
      valid: false,
      error:
        'Mohon isi cara kontak yang aman (email, Signal, atau WhatsApp) minimal 4 karakter.',
    };
  }

  return {
    valid: true,
    data: { nama, topik, kontak, cerita, darurat },
  };
}

export function toPublicCaseStatus(record: StoredHelpCase): PublicHelpCaseStatus {
  const statusLabel =
    record.status === 'didampingi'
      ? 'Pendamping aktif ditugaskan'
      : record.status === 'verifikasi'
        ? 'Sedang diverifikasi tim piket'
        : record.darurat
          ? 'Diterima · Prioritas Darurat (Tim Piket Siaga)'
          : 'Diterima di antrean aman tim pendamping';

  const stepIndex =
    record.status === 'didampingi' ? 2 : record.status === 'verifikasi' ? 1 : 0;

  return {
    referenceId: record.referenceId,
    alias: record.alias,
    topik: record.topik,
    darurat: record.darurat,
    status: record.status,
    statusLabel,
    createdAt: record.createdAt,
    timeline: [
      {
        label: 'Laporan diterima & dienkripsi di posko',
        done: true,
        active: stepIndex === 0,
      },
      {
        label: 'Pemetaan risiko & penugasan pendamping',
        done: stepIndex >= 1,
        active: stepIndex === 1,
      },
      {
        label: 'Tindak lanjut melalui kontak aman pilihan Anda',
        done: stepIndex >= 2,
        active: stepIndex === 2,
      },
    ],
  };
}

export function sanitizeDonationPledgeInput(body: unknown): {
  valid: boolean;
  error?: string;
  data?: { donorAlias: string; amount: number; program: string };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Data dukungan tidak valid.' };
  }
  const rec = body as Record<string, unknown>;
  const rawAlias = typeof rec.donorAlias === 'string' ? rec.donorAlias.trim().slice(0, 60) : '';
  const donorAlias = rawAlias || 'Sahabat Solidaritas';
  const amount = Math.round(Number(rec.amount));
  if (!Number.isFinite(amount) || amount < 10000 || amount > 500000000) {
    return {
      valid: false,
      error: 'Nominal dukungan minimal Rp 10.000 dan maksimal Rp 500.000.000.',
    };
  }
  const rawProgram = typeof rec.program === 'string' ? rec.program.trim() : '';
  const program = (DONATION_PROGRAMS as readonly string[]).includes(rawProgram)
    ? rawProgram
    : DONATION_PROGRAMS[0];

  return {
    valid: true,
    data: { donorAlias, amount, program },
  };
}
