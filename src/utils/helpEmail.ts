import type { HelpTopic } from './advocacy.ts';

export const DEFAULT_HELP_RECIPIENT_EMAIL = 'mapmaipendipsikologi@gmail.com';

export interface HelpEmailPayload {
  referenceId: string;
  alias: string;
  topik: HelpTopic;
  kontak: string;
  cerita: string;
  darurat: boolean;
  createdAt: string;
}

export type EmailDeliveryStatus = 'sent' | 'pending_config' | 'failed';

export interface EmailNotificationResult {
  recipient: string;
  status: EmailDeliveryStatus;
}

/**
 * Strips CR/LF and control characters from header fields to prevent email header injection.
 */
export function sanitizeEmailHeader(value: string, maxLen = 180): string {
  return value
    .replace(/[\r\n\0]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Escapes HTML special characters for safe email HTML rendering.
 */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildHelpEmailContent(payload: HelpEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const priorityTag = payload.darurat ? '[DARURAT] ' : '';
  const safeRef = sanitizeEmailHeader(payload.referenceId, 24);
  const safeTopik = sanitizeEmailHeader(payload.topik, 80);
  const safeAlias = sanitizeEmailHeader(payload.alias || 'Sahabat Anonim', 80);

  const subject = sanitizeEmailHeader(
    `${priorityTag}Permintaan Bantuan ${safeRef} — ${safeTopik} (${safeAlias})`,
    180
  );

  const ceritaText = payload.cerita.trim() || '(Tidak diisi oleh pelapor)';
  const priorityText = payload.darurat
    ? 'DARURAT — Pelapor menandai sedang dalam bahaya / butuh bantuan segera'
    : 'Reguler';

  const text = [
    '=== PERMINTAAN BANTUAN BARU (ADVOKASI TRANSPUAN & KELOMPOK TERTINDAS) ===',
    '',
    `Kode Rujukan : ${safeRef}`,
    `Prioritas    : ${priorityText}`,
    `Waktu Masuk  : ${payload.createdAt}`,
    `Nama/Samaran : ${safeAlias}`,
    `Jenis Bantuan: ${safeTopik}`,
    `Kontak Aman  : ${payload.kontak}`,
    '',
    'Ringkasan / Cerita:',
    ceritaText,
    '',
    '---',
    'Mohon tangani informasi ini secara rahasia dan gunakan kontak aman yang dipilih pelapor.',
    'Hotline & WhatsApp Posko: 0821-3719-2562',
  ].join('\n');

  const html = [
    '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#141414;line-height:1.55;max-width:640px;">',
    payload.darurat
      ? '<div style="background:#b4232a;color:#ffffff;padding:12px 16px;border-radius:8px;font-weight:700;margin-bottom:16px;">PRIORITAS DARURAT: Pelapor menandai sedang dalam bahaya dan membutuhkan bantuan segera.</div>'
      : '',
    `<h2 style="margin:0 0 12px;color:#5e2498;">Permintaan Bantuan Baru (${escapeHtml(safeRef)})</h2>`,
    '<table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">',
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;width:150px;">Kode Rujukan</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeRef)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Prioritas</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(priorityText)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Nama / Samaran</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeAlias)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Jenis Bantuan</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeTopik)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Kontak Aman</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(payload.kontak)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Waktu Masuk</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(payload.createdAt)}</td></tr>`,
    '</table>',
    '<div style="background:#f7f1fc;border:1px solid #dec6f4;border-radius:8px;padding:12px 14px;">',
    '<div style="font-weight:700;margin-bottom:6px;color:#4a1d7c;">Ringkasan / Cerita Pelapor:</div>',
    `<p style="margin:0;white-space:pre-wrap;">${escapeHtml(ceritaText)}</p>`,
    '</div>',
    '<p style="margin-top:16px;font-size:12px;color:#574d5f;">Pesan otomatis dari formulir aman Advokasi Transpuan &amp; Kelompok Tertindas. Harap menjaga kerahasiaan data pelapor.</p>',
    '</div>',
  ].join('');

  return { subject, text, html };
}

export function buildHelpMailtoUrl(
  payload: HelpEmailPayload,
  recipient: string = DEFAULT_HELP_RECIPIENT_EMAIL
): string {
  const { subject, text } = buildHelpEmailContent(payload);
  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}
