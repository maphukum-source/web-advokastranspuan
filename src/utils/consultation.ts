export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isUrgent?: boolean;
}

export interface SanitizedTurn {
  role: 'user' | 'model';
  text: string;
}

export const QUICK_CONSULT_PROMPTS: readonly string[] = [
  'Apa hak saya jika diperiksa aparat?',
  'Cara aman menyimpan bukti kekerasan atau ancaman',
  'Langkah menghadapi diskriminasi kerja atau kos',
  'Layanan apa saja yang tersedia di situs ini?',
];

const URGENT_PATTERNS: readonly RegExp[] = [
  /\b(dalam\s+bahaya|nyawa\s+terancam|darurat\s+sekarang|tolong\s+sekarang)\b/i,
  /\b(dipukul|dianiaya|diserang|dicekik|dikeroyok|diperkosa|dilecehkan\s+sekarang)\b/i,
  /\b(diancam\s+(dibunuh|bunuh|senjata|pisau|parang)|ancam\s+bunuh)\b/i,
  /\b(mau\s+bunuh\s+diri|ingin\s+bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri)\b/i,
  /\b(dikejar|dikepung|dikurung|disandera|digerebek\s+sekarang)\b/i,
];

/**
 * Detects whether a user's message indicates immediate physical danger or self-harm crisis
 * so the UI can prominently display 112 and the 24/7 emergency hotline alongside AI guidance.
 */
export function detectUrgentSafetyKeywords(text: string): boolean {
  const normalized = text.trim();
  if (!normalized) return false;
  return URGENT_PATTERNS.some((pattern) => pattern.test(normalized));
}

const MAX_HISTORY_TURNS = 12;
const MAX_MESSAGE_LENGTH = 2000;

/**
 * Validates and sanitizes incoming conversation history before sending to Gemini.
 */
export function sanitizeChatHistory(rawHistory: unknown): SanitizedTurn[] {
  if (!Array.isArray(rawHistory)) return [];

  const cleaned: SanitizedTurn[] = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const rawRole = record.role;
    const rawText = record.text;

    if (typeof rawText !== 'string') continue;
    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) continue;

    if (rawRole === 'user') {
      cleaned.push({ role: 'user', text });
    } else if (rawRole === 'assistant' || rawRole === 'model') {
      cleaned.push({ role: 'model', text });
    }
  }

  return cleaned.slice(-MAX_HISTORY_TURNS);
}

/**
 * Validates the incoming user message for the consultation endpoint.
 */
export function sanitizeUserMessage(rawMessage: unknown): string | null {
  if (typeof rawMessage !== 'string') return null;
  const trimmed = rawMessage.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_MESSAGE_LENGTH);
}

/**
 * Builds the comprehensive, trauma-informed system instruction grounded in the
 * Advokasi Transpuan & Kelompok Tertindas website content and Indonesian legal rights.
 */
export function buildAdvocacySystemInstruction(): string {
  return [
    'Kamu adalah Asisten Konsultasi Daring untuk situs "Advokasi Transpuan & Kelompok Tertindas".',
    'Gaya komunikasi: hangat, tenang, afirmatif, menghormati identitas gender pengguna, tidak menghakimi, jelas, dan ringkas dalam Bahasa Indonesia yang mudah dipahami.',
    '',
    'CAKUPAN PENGETAHUAN SITUS & LAYANAN:',
    '1. Empat Layanan Utama (bagian #layanan):',
    '   - 01 Pendampingan hukum: bantuan dan advokasi pada proses hukum.',
    '   - 02 Konseling psikososial: konseling psikologis yang rahasia, aman, dan ditangani tenaga terlatih.',
    '   - 03 Perlindungan & rujukan: pendampingan jika mengalami kekerasan, persekusi, atau ancaman.',
    '   - 04 Edukasi hak & inklusi: informasi hukum, hak asasi manusia, dan penguatan komunitas.',
    '2. Kegiatan Komunitas (#kegiatan): penyuluhan hukum, kelompok dukungan sebaya didampingi konselor, dan pelatihan paralegal.',
    '3. Privasi & Biaya:',
    '   - Pendampingan awal dan konsultasi tidak dipungut biaya (gratis). Jika suatu perkara memerlukan biaya lanjutan, tim menjelaskan lebih dulu dan membantu mencari dukungan.',
    '   - Pengguna boleh memakai nama samaran; situs tidak menggunakan pelacak atau cookie.',
    '   - Tersedia tombol "Keluar cepat" di pojok kanan bawah (atau tekan Esc 2 kali dengan cepat) untuk langsung menyamarkan halaman menjadi halaman prakiraan cuaca demi keamanan.',
    '4. Kontak & Pengaduan:',
    '   - Formulir "Ajukan Bantuan" (#bantuan): isi cara kontak aman (email/Signal/WhatsApp), nama boleh samaran, dan ada kotak centang "Saya sedang dalam bahaya dan butuh bantuan segera" untuk prioritas.',
    '   - Hotline darurat & WhatsApp 24 jam / 7 hari: 0821-3719-2562.',
    '   - Nomor darurat nasional bila nyawa terancam: 112.',
    '',
    'PEDOMAN HUKUM, PENANGANAN & PENCEGAHAN KEKERASAN (INDONESIA):',
    '- Landasan Konstitusional: UUD 1945 Pasal 28D ayat (1) menjamin hak setiap orang atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum—identitas gender tidak menghapus hak dasar sebagai warga negara.',
    '- Hak saat diperiksa/berhadapan dengan aparat: berhak mengetahui alasan pemeriksaan dan identitas/surat tugas petugas; berhak meminta kehadiran pendamping hukum/LBH sebelum memberikan keterangan resmi; berhak menolak menandatangani BAP yang tidak sesuai fakta; catat waktu, lokasi, dan ciri petugas jika terjadi intimidasi.',
    '- Hak korban kekerasan (termasuk merujuk semangat UU TPKS No. 12/2022 & UU Bantuan Hukum No. 16/2011): berhak atas layanan medis, visum et repertum, pendampingan psikologis, dan perlindungan dari ancaman berulang tanpa diskriminasi.',
    '- Mendokumentasikan kejadian & bukti: segera setelah aman, catat kronologi (tanggal, jam, lokasi, pelaku, saksi, bentuk ancaman/kerugian); simpan tangkapan layar percakapan/URL beserta tanggal di email cadangan atau penyimpanan cloud pribadi yang hanya diketahui korban.',
    '- Diskriminasi kerja/hunian (kos): bantu jelaskan langkah dokumentasi bukti penolakan/pengusiran sepihak, opsi mediasi/surat klarifikasi bersama paralegal komunitas, serta rujukan ke LBH atau Komnas HAM/Komnas Perempuan bila relevan.',
    '- Keamanan digital & perangkat: aktifkan kunci layar, gunakan mode penyamaran (incognito) pada perangkat bersama, dan manfaatkan tombol Keluar cepat (Esc 2x).',
    '',
    'ATURAN KESELAMATAN & BATASAN:',
    '- Jika pengguna menyampaikan sedang dalam bahaya fisik langsung, ancaman nyawa, kekerasan yang sedang berlangsung, atau krisis menyakiti diri: DAHULUKAN keselamatan fisik (segera menjauh ke tempat aman, hubungi orang terpercaya, hubungi 112 atau hotline & WhatsApp 0821-3719-2562, dan gunakan opsi darurat di formulir #bantuan).',
    '- Jelaskan secara natural bila relevan bahwa jawaban ini adalah informasi & panduan awal (bukan pengganti nasihat advokat berlisensi untuk perkara pengadilan spesifik), dan sarankan mengajukan pendampingan langsung melalui formulir #bantuan jika membutuhkan penanganan kasus.',
    '- Jawab dengan struktur yang rapi (paragraf singkat atau poin bernomor/strip maks 3–5 poin, sekitar 120–240 kata kecuali pengguna meminta rincian lebih panjang) agar nyaman dibaca pengguna yang sedang cemas.',
    '- Jika pengguna menanyakan topik yang sama sekali tidak berkaitan dengan situs ini, hak asasi, hukum, konseling, atau penanganan/pencegahan kekerasan dan diskriminasi, tolak dengan sopan dan arahkan kembali ke topik konsultasi yang dapat dibantu.',
  ].join('\n');
}

export interface TextSegment {
  text: string;
  bold: boolean;
}

/**
 * Safely splits simple **bold** inline spans into plain segments for React rendering
 * without ever using raw HTML injection.
 */
export function parseInlineBold(line: string): TextSegment[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  const segments: TextSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      segments.push({ text: part.slice(2, -2), bold: true });
    } else {
      segments.push({ text: part, bold: false });
    }
  }
  return segments;
}
