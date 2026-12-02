export const HELP_TOPICS = [
  'Pendampingan hukum',
  'Konseling psikososial',
  'Perlindungan & rujukan',
  'Edukasi hak & inklusi',
  'Konsultasi daring',
  'Ikut penyuluhan / kelompok dukungan',
] as const;

export type HelpTopic = (typeof HELP_TOPICS)[number];

export interface HelpFormValues {
  nama: string;
  topik: HelpTopic;
  kontak: string;
  cerita: string;
  darurat: boolean;
}

export interface HelpValidationResult {
  valid: boolean;
  error?: string;
}

export interface HelpSubmissionReceipt {
  referenceId: string;
  alias: string;
  topik: HelpTopic;
  kontak: string;
  darurat: boolean;
  message: string;
  emergencyBanner?: string;
}

/**
 * Matches a clicked service or CTA topic string to a canonical HelpTopic option.
 */
export function matchHelpTopic(rawTopic?: string | null): HelpTopic {
  if (!rawTopic) return HELP_TOPICS[0];
  const normalized = rawTopic.trim().toLowerCase();
  const exact = HELP_TOPICS.find((t) => t.toLowerCase() === normalized);
  if (exact) return exact;
  const partial = HELP_TOPICS.find(
    (t) =>
      t.toLowerCase().includes(normalized) ||
      normalized.includes(t.toLowerCase())
  );
  return partial ?? HELP_TOPICS[0];
}

/**
 * Validates the confidential help request form.
 * Alias and detailed story are intentionally optional for user safety,
 * while a safe contact channel is required so the team can respond.
 */
export function validateHelpRequest(
  values: HelpFormValues
): HelpValidationResult {
  const kontak = values.kontak.trim();
  if (!kontak) {
    return {
      valid: false,
      error:
        'Mohon isi cara aman untuk menghubungi Anda (misalnya email, Signal, atau WhatsApp) agar tim bisa membalas.',
    };
  }
  if (kontak.length < 4) {
    return {
      valid: false,
      error:
        'Detail kontak terlalu singkat. Mohon tuliskan alamat email, akun Signal, atau nomor kontak yang dapat dihubungi.',
    };
  }
  return { valid: true };
}

/**
 * Generates a privacy-respecting local confirmation summary without storing trackers or cookies.
 */
export function buildSubmissionSummary(
  values: HelpFormValues,
  timestampMs: number = Date.now()
): HelpSubmissionReceipt {
  const alias = values.nama.trim() || 'Sahabat Anonim';
  const suffix = String(timestampMs).slice(-5);
  const referenceId = `ADV-${suffix}`;
  const emergencyBanner = values.darurat
    ? 'Jika Anda dalam bahaya sekarang, segera pindah ke tempat aman dan hubungi 112 atau hotline & WhatsApp darurat 24 jam di 0821-3719-2562.'
    : undefined;

  return {
    referenceId,
    alias,
    topik: values.topik,
    kontak: values.kontak.trim(),
    darurat: values.darurat,
    emergencyBanner,
    message:
      'Ringkasan permintaan Anda telah dicatat sementara di sesi ini. Ini adalah pratinjau situs tanpa pelacak: untuk terhubung langsung dengan tim pendamping saat ini, silakan hubungi hotline darurat di bawah atau salin nomor rujukan Anda.',
  };
}

/**
 * Pure timing check for double-Escape quick exit (within 800ms by default).
 */
export function shouldTriggerQuickExit(
  lastEscTimeMs: number,
  nowMs: number,
  windowMs: number = 800
): boolean {
  if (lastEscTimeMs <= 0 || nowMs < lastEscTimeMs) return false;
  return nowMs - lastEscTimeMs < windowMs;
}
