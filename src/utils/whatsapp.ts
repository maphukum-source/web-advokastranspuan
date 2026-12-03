export const HOTLINE_DISPLAY = '0821-3719-2562';
export const HOTLINE_RAW = '082137192562';
export const HOTLINE_E164 = '6282137192562';
export const HOTLINE_TEL_HREF = `tel:+${HOTLINE_E164}`;

export const DEFAULT_WA_MESSAGE =
  'Halo Tim Advokasi Transpuan & Kelompok Tertindas, saya membutuhkan bantuan atau konsultasi rahasia.';

export interface WhatsAppQuickTopic {
  id: string;
  label: string;
  message: string;
  urgent?: boolean;
}

export const WHATSAPP_QUICK_TOPICS: WhatsAppQuickTopic[] = [
  {
    id: 'hukum',
    label: 'Pendampingan Hukum',
    message:
      'Halo Tim Advokasi, saya ingin berkonsultasi mengenai pendampingan hukum secara rahasia.',
  },
  {
    id: 'konseling',
    label: 'Konseling Psikologis',
    message:
      'Halo Tim Advokasi, saya membutuhkan layanan konseling psikososial yang aman dan rahasia.',
  },
  {
    id: 'darurat',
    label: 'Kondisi Darurat',
    message:
      'DARURAT: Halo Tim Advokasi, saya sedang membutuhkan bantuan dan perlindungan segera.',
    urgent: true,
  },
  {
    id: 'kegiatan',
    label: 'Tanya Kegiatan',
    message:
      'Halo Tim Advokasi, saya ingin bertanya tentang jadwal kegiatan komunitas dan pendaftaran.',
  },
];

export function formatWhatsAppPayload(message: string, alias?: string): string {
  const cleanMessage = message.trim() || DEFAULT_WA_MESSAGE;
  const cleanAlias = (alias ?? '').trim();
  if (!cleanAlias) return cleanMessage;
  return `Halo, saya ${cleanAlias}.\n\n${cleanMessage}`;
}

export function buildWhatsAppChatUrl(message: string, alias?: string): string {
  const payload = formatWhatsAppPayload(message, alias);
  return `https://wa.me/${HOTLINE_E164}?text=${encodeURIComponent(payload)}`;
}

export function buildWhatsAppCopyText(message: string, alias?: string): string {
  const payload = formatWhatsAppPayload(message, alias);
  return `WhatsApp Hotline: ${HOTLINE_DISPLAY} (+${HOTLINE_E164})\n\nPesan:\n${payload}`;
}
