import type { HelpTopic } from './advocacy';
import type { ChatMessage } from './consultation';

export type TriageScenarioId =
  | 'kekerasan'
  | 'aparat'
  | 'diskriminasi'
  | 'digital';

export interface TriageScenario {
  id: TriageScenarioId;
  shortLabel: string;
  title: string;
  urgencyLevel: 'darurat' | 'segera' | 'terencana';
  urgencyLabel: string;
  summary: string;
  steps: string[];
  legalBasis: { title: string; detail: string }[];
  recommendedTopic: HelpTopic;
  chatPrompt: string;
}

export const TRIAGE_SCENARIOS: TriageScenario[] = [
  {
    id: 'kekerasan',
    shortLabel: 'Kekerasan & Ancaman',
    title: 'Kekerasan fisik, seksual, atau ancaman langsung',
    urgencyLevel: 'darurat',
    urgencyLabel: 'Prioritas keselamatan',
    summary:
      'Keselamatan tubuh dan nyawa Anda adalah yang paling utama. Langkah hukum bisa menyusul setelah Anda berada di tempat aman.',
    steps: [
      'Menjauh ke tempat aman (rumah teman terpercaya, pos komunitas, atau ruang publik ramai).',
      'Jika dalam bahaya langsung, hubungi 112 atau hotline & WhatsApp darurat 0821-3719-2562.',
      'Amankan bukti tanpa membahayakan diri: foto luka/kerusakan, simpan pakaian bila terjadi kekerasan seksual, jangan hapus pesan ancaman.',
      'Minta pendampingan untuk visum et repertum di fasilitas kesehatan dan konsultasi sebelum melapor.',
    ],
    legalBasis: [
      {
        title: 'UU No. 12 Tahun 2022 (UU TPKS)',
        detail:
          'Menjamin hak korban kekerasan seksual atas penanganan, perlindungan, pendampingan, dan pemulihan tanpa diskriminasi.',
      },
      {
        title: 'KUHP & UU Perlindungan Saksi dan Korban',
        detail:
          'Korban kekerasan berhak memperoleh perlindungan fisik, layanan medis/psikologis, dan kerahasiaan identitas.',
      },
    ],
    recommendedTopic: 'Perlindungan & rujukan',
    chatPrompt:
      'Saya menghadapi kekerasan atau ancaman. Tolong jelaskan langkah aman segera, cara menyimpan bukti yang sah secara hukum, dan bagaimana proses visum serta rujukan perlindungan.',
  },
  {
    id: 'aparat',
    shortLabel: 'Diperiksa Aparat',
    title: 'Diperiksa, dirazia, atau dimintai keterangan aparat',
    urgencyLevel: 'segera',
    urgencyLabel: 'Pendampingan cepat',
    summary:
      'Anda tetap memiliki hak konstitusional penuh di hadapan hukum, termasuk hak atas perlakuan bermartabat dan didampingi penasihat hukum.',
    steps: [
      'Tetap tenang; tanyakan secara sopan nama petugas, surat tugas, dan dasar pemeriksaan.',
      'Segera kabari 1 kontak darurat atau pendamping hukum mengenai lokasi dan waktu Anda diperiksa.',
      'Anda berhak meminta kehadiran penasihat hukum/LBH sebelum memberikan keterangan resmi (BAP).',
      'Baca seluruh isi BAP dengan teliti; Anda berhak menolak menandatangani jika isi tidak sesuai fakta atau ada tekanan.',
    ],
    legalBasis: [
      {
        title: 'UUD 1945 Pasal 28D ayat (1)',
        detail:
          'Setiap orang berhak atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan sama di hadapan hukum.',
      },
      {
        title: 'KUHAP Pasal 54–56 & UU No. 16/2011',
        detail:
          'Menjamin hak bantuan hukum cuma-cuma dan pendampingan penasihat hukum pada setiap tingkat pemeriksaan.',
      },
    ],
    recommendedTopic: 'Pendampingan hukum',
    chatPrompt:
      'Saya atau teman saya sedang berhadapan dengan pemeriksaan atau razia aparat. Apa saja hak hukum yang wajib dihormati dan langkah aman agar tidak dirugikan saat BAP?',
  },
  {
    id: 'diskriminasi',
    shortLabel: 'Diskriminasi Kerja & Kos',
    title: 'Diskriminasi di tempat kerja, kos, atau layanan publik',
    urgencyLevel: 'terencana',
    urgencyLabel: 'Dokumentasi & advokasi',
    summary:
      'Penolakan sepihak, pengusiran kos tanpa dasar, pemecatan tidak adil, atau penolakan layanan kesehatan dapat diadvokasi secara terstruktur.',
    steps: [
      'Catat kronologi lengkap: tanggal, waktu, tempat, nama/jabatan pihak terkait, dan kalimat/tindakan diskriminatif.',
      'Simpan bukti tertulis: chat, email, pengumuman, perjanjian kerja/sewa kos, atau kuitansi pembayaran.',
      'Hindari menandatangani surat pengunduran diri atau kesepakatan sepihak di bawah tekanan.',
      'Konsultasikan langkah mediasi, somasi, atau pengaduan ke LBH, Komnas HAM, atau dinas terkait bersama pendamping.',
    ],
    legalBasis: [
      {
        title: 'UUD 1945 Pasal 28I ayat (2)',
        detail:
          'Setiap orang berhak bebas dari perlakuan yang bersifat diskriminatif atas dasar apa pun dan berhak mendapat perlindungan.',
      },
      {
        title: 'UU No. 39 Tahun 1999 tentang HAM',
        detail:
          'Menegaskan perlindungan martabat manusia, hak atas pekerjaan layak, tempat tinggal, dan layanan kesehatan.',
      },
    ],
    recommendedTopic: 'Pendampingan hukum',
    chatPrompt:
      'Saya mengalami diskriminasi di tempat kerja, kos, atau layanan publik. Bukti apa saja yang perlu saya kumpulkan dan jalur advokasi atau hukum apa yang bisa ditempuh?',
  },
  {
    id: 'digital',
    shortLabel: 'Kekerasan Digital',
    title: 'Doxxing, pemerasan daring, atau penyebaran konten intim',
    urgencyLevel: 'segera',
    urgencyLabel: 'Amankan akun & bukti',
    summary:
      'Kekerasan berbasis gender online (KBGO) adalah pelanggaran hukum. Jangan memenuhi tuntutan pemeras dan segera amankan bukti digital.',
    steps: [
      'Ambil tangkapan layar utuh yang memperlihatkan URL, nama akun pelaku, tanggal, dan jam kejadian.',
      'Aktifkan autentikasi dua faktor (2FA), ganti kata sandi akun penting, dan ubah privasi akun menjadi privat.',
      'Jangan transfer uang atau mengirim materi tambahan jika diperas; putus komunikasi setelah bukti tersimpan.',
      'Laporkan konten ke platform untuk penghapusan (takedown) dan hubungi pendamping hukum untuk kajian UU TPKS / UU PDP.',
    ],
    legalBasis: [
      {
        title: 'UU TPKS Pasal 14 (KSBE)',
        detail:
          'Mengatur tindak pidana kekerasan seksual berbasis elektronik, termasuk penyebaran konten intim non-konsensual dan penguntitan digital.',
      },
      {
        title: 'UU No. 27 Tahun 2022 (UU PDP)',
        detail:
          'Melindungi data pribadi dari pengumpulan, pengungkapan, dan penyalahgunaan tanpa persetujuan (doxxing).',
      },
    ],
    recommendedTopic: 'Perlindungan & rujukan',
    chatPrompt:
      'Saya mengalami kekerasan digital (doxxing, pemerasan, atau penyebaran konten pribadi tanpa izin). Bagaimana cara mengamankan bukti digital yang sah dan langkah pelaporannya?',
  },
];

export type DirectoryCategory =
  | 'Semua'
  | 'Bantuan Hukum'
  | 'Konseling'
  | 'Medis & Visum'
  | 'Rumah Aman';

export type DirectoryRegion =
  | 'Semua'
  | 'Nasional / Daring'
  | 'Jabodetabek'
  | 'Bandung & Jabar'
  | 'Yogyakarta & Jateng'
  | 'Surabaya & Jatim'
  | 'Medan & Sumatra'
  | 'Bali & Nusa Tenggara'
  | 'Balikpapan & Kalimantan'
  | 'Makassar & Sulawesi'
  | 'Ambon & Maluku'
  | 'Jayapura & Papua';

export interface SafeResource {
  id: string;
  name: string;
  region: Exclude<DirectoryRegion, 'Semua'>;
  category: Exclude<DirectoryCategory, 'Semua'>;
  hours: string;
  accessNote: string;
  description: string;
  contactLabel: string;
  recommendedTopic: HelpTopic;
}

export const DIRECTORY_CATEGORIES: DirectoryCategory[] = [
  'Semua',
  'Bantuan Hukum',
  'Konseling',
  'Medis & Visum',
  'Rumah Aman',
];

export const DIRECTORY_REGIONS: DirectoryRegion[] = [
  'Semua',
  'Nasional / Daring',
  'Jabodetabek',
  'Bandung & Jabar',
  'Yogyakarta & Jateng',
  'Surabaya & Jatim',
  'Medan & Sumatra',
  'Bali & Nusa Tenggara',
  'Balikpapan & Kalimantan',
  'Makassar & Sulawesi',
  'Ambon & Maluku',
  'Jayapura & Papua',
];

export const SAFE_DIRECTORY: SafeResource[] = [
  {
    id: 'res-hotline-nasional',
    name: 'Posko Respons Cepat & Rujukan Daring',
    region: 'Nasional / Daring',
    category: 'Bantuan Hukum',
    hours: '24 Jam · Setiap Hari',
    accessNote: 'Gratis · Boleh anonim',
    description:
      'Konsultasi awal, pemetaan risiko keselamatan, dan penghubungan dengan pengacara atau paralegal terdekat.',
    contactLabel: 'Hotline & WA 0821-3719-2562 / Formulir Aman',
    recommendedTopic: 'Pendampingan hukum',
  },
  {
    id: 'res-konseling-daring',
    name: 'Klinik Dukungan Psikososial Afirmatif',
    region: 'Nasional / Daring',
    category: 'Konseling',
    hours: 'Senin–Sabtu · 09.00–20.00 WIB',
    accessNote: 'Daring aman · Konselor terlatih',
    description:
      'Sesi konseling trauma-informed untuk pemulihan pasca kekerasan, perundungan, dan tekanan identitas.',
    contactLabel: 'Penjadwalan via Formulir Aman',
    recommendedTopic: 'Konseling psikososial',
  },
  {
    id: 'res-lbh-jakarta',
    name: 'Jaringan Pendamping Hukum & Paralegal Jabodetabek',
    region: 'Jabodetabek',
    category: 'Bantuan Hukum',
    hours: 'Senin–Jumat · 09.00–17.00 WIB (Darurat 24 Jam)',
    accessNote: 'Pendampingan BAP & litigasi',
    description:
      'Pendampingan pemeriksaan kepolisian, penyusunan kronologi hukum, serta advokasi kasus persekusi dan pengusiran.',
    contactLabel: 'Rujukan melalui Koordinator Kasus',
    recommendedTopic: 'Pendampingan hukum',
  },
  {
    id: 'res-visum-jakarta',
    name: 'Jejaring Layanan Medis & Pendamping Visum Ramah',
    region: 'Jabodetabek',
    category: 'Medis & Visum',
    hours: '24 Jam · Koordinasi IGD Mitra',
    accessNote: 'Non-diskriminatif · Rahasia medis',
    description:
      'Pendampingan pemeriksaan medis, visum et repertum, dan akses layanan kesehatan darurat tanpa stigma.',
    contactLabel: 'Koordinasi cepat via Hotline',
    recommendedTopic: 'Perlindungan & rujukan',
  },
  {
    id: 'res-shelter-jabar',
    name: 'Rujukan Rumah Singgah Aman Wilayah Barat',
    region: 'Bandung & Jabar',
    category: 'Rumah Aman',
    hours: 'Penilaian Risiko 24 Jam',
    accessNote: 'Lokasi dirahasiakan demi keamanan',
    description:
      'Tempat tinggal sementara bagi penyintas kekerasan atau pengusiran mendadak dengan pendampingan pemulihan.',
    contactLabel: 'Akses melalui asesmen tim perlindungan',
    recommendedTopic: 'Perlindungan & rujukan',
  },
  {
    id: 'res-konseling-jabar',
    name: 'Ruang Pulih & Kelompok Dukungan Sebaya Bandung',
    region: 'Bandung & Jabar',
    category: 'Konseling',
    hours: 'Selasa–Sabtu · 10.00–18.00 WIB',
    accessNote: 'Tatap muka aman & daring',
    description:
      'Pendampingan psikologis individu dan kelompok dukungan sebaya bagi transpuan dan kelompok rentan.',
    contactLabel: 'Daftar melalui Formulir Aman',
    recommendedTopic: 'Konseling psikososial',
  },
  {
    id: 'res-hukum-jogja',
    name: 'Simpul Bantuan Hukum & Advokasi DIY–Jateng',
    region: 'Yogyakarta & Jateng',
    category: 'Bantuan Hukum',
    hours: 'Senin–Sabtu · 09.00–17.00 WIB',
    accessNote: 'Paralegal komunitas & pengacara',
    description:
      'Advokasi diskriminasi kerja/kos, pendampingan administrasi kependudukan, dan pendampingan hukum kasus kekerasan.',
    contactLabel: 'Rujukan via Tim Advokasi',
    recommendedTopic: 'Pendampingan hukum',
  },
  {
    id: 'res-medis-jatim',
    name: 'Jaringan Layanan Kesehatan & Perlindungan Jatim',
    region: 'Surabaya & Jatim',
    category: 'Medis & Visum',
    hours: 'Senin–Minggu · Rujukan Cepat',
    accessNote: 'Ramah transpuan · Privasi terjaga',
    description:
      'Rujukan pemeriksaan medis pasca kekerasan, pendampingan visum, dan konseling pemulihan awal di Jawa Timur.',
    contactLabel: 'Koordinasi via Formulir Aman / Hotline',
    recommendedTopic: 'Perlindungan & rujukan',
  },
  {
    id: 'res-hukum-sumatra',
    name: 'Simpul Paralegal & Bantuan Hukum Medan–Sumatra',
    region: 'Medan & Sumatra',
    category: 'Bantuan Hukum',
    hours: 'Senin–Sabtu · 09.00–18.00 WIB (Darurat 24 Jam)',
    accessNote: 'Gratis · Jejaring pengacara Sumatra Utara & Riau',
    description:
      'Pendampingan pemeriksaan aparat, advokasi persekusi, pengusiran sepihak, dan rujukan bantuan hukum lintas kota Sumatra.',
    contactLabel: 'Koordinasi Hotline & WA 0821-3719-2562',
    recommendedTopic: 'Pendampingan hukum',
  },
  {
    id: 'res-konseling-bali',
    name: 'Ruang Pulih & Dukungan Psikososial Bali–Nusa Tenggara',
    region: 'Bali & Nusa Tenggara',
    category: 'Konseling',
    hours: 'Senin–Sabtu · 10.00–19.00 WITA',
    accessNote: 'Tatap muka ramah & daring aman',
    description:
      'Konseling psikologis afirmatif, pemulihan trauma, serta pendampingan komunitas transpuan di Denpasar, Mataram, dan Kupang.',
    contactLabel: 'Koordinasi Hotline & WA 0821-3719-2562',
    recommendedTopic: 'Konseling psikososial',
  },
  {
    id: 'res-shelter-kalimantan',
    name: 'Pos Perlindungan & Rumah Singgah Kalimantan',
    region: 'Balikpapan & Kalimantan',
    category: 'Rumah Aman',
    hours: 'Penilaian Risiko 24 Jam · WITA',
    accessNote: 'Lokasi dirahasiakan · Evakuasi aman',
    description:
      'Rujukan tempat singgah sementara bagi penyintas kekerasan atau ancaman langsung di Balikpapan, Samarinda, dan Banjarmasin.',
    contactLabel: 'Asesmen cepat via WA 0821-3719-2562',
    recommendedTopic: 'Perlindungan & rujukan',
  },
  {
    id: 'res-hukum-makassar',
    name: 'Jejaring Advokasi & Pendampingan Makassar–Sulawesi',
    region: 'Makassar & Sulawesi',
    category: 'Bantuan Hukum',
    hours: 'Senin–Sabtu · 09.00–18.00 WITA',
    accessNote: 'Paralegal komunitas & LBH mitra',
    description:
      'Pendampingan hukum diskriminasi kerja, pencatatan administrasi kependudukan, serta respons cepat kekerasan di Sulawesi.',
    contactLabel: 'Koordinasi Hotline & WA 0821-3719-2562',
    recommendedTopic: 'Pendampingan hukum',
  },
  {
    id: 'res-medis-maluku',
    name: 'Layanan Medis Ramah & Pendamping Visum Ambon–Maluku',
    region: 'Ambon & Maluku',
    category: 'Medis & Visum',
    hours: '24 Jam · Koordinasi Klinik & IGD Mitra WIT',
    accessNote: 'Rahasia medis · Tanpa stigma',
    description:
      'Pendampingan pemeriksaan medis darurat, visum et repertum, dan akses kesehatan seksual/reproduksi ramah transpuan di Maluku.',
    contactLabel: 'Koordinasi Hotline & WA 0821-3719-2562',
    recommendedTopic: 'Perlindungan & rujukan',
  },
  {
    id: 'res-shelter-papua',
    name: 'Simpul Perlindungan & Pemulihan Jayapura–Papua',
    region: 'Jayapura & Papua',
    category: 'Rumah Aman',
    hours: 'Siaga 24 Jam · WIT',
    accessNote: 'Aman · Pendampingan komunitas Tanah Papua',
    description:
      'Rujukan ruang aman sementara, pendampingan keluarga dan komunitas, serta penghubung advokasi hukum bagi transpuan di Papua.',
    contactLabel: 'Koordinasi Hotline & WA 0821-3719-2562',
    recommendedTopic: 'Perlindungan & rujukan',
  },
];

export function filterSafeDirectory(
  items: SafeResource[],
  region: DirectoryRegion,
  category: DirectoryCategory,
  query: string
): SafeResource[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (region !== 'Semua' && item.region !== region) return false;
    if (category !== 'Semua' && item.category !== category) return false;
    if (!q) return true;
    const haystack =
      `${item.name} ${item.region} ${item.category} ${item.description} ${item.accessNote}`.toLowerCase();
    return haystack.includes(q);
  });
}

export const EVIDENCE_OPTIONS = [
  'Foto luka atau kerusakan barang',
  'Tangkapan layar chat / ancaman / unggahan',
  'Rekaman suara atau video',
  'Dokumen / surat kerja / perjanjian kos',
  'Saksi yang melihat atau mendengar',
  'Catatan medis atau visum',
] as const;

export interface ChronologyInput {
  alias: string;
  tanggalWaktu: string;
  lokasi: string;
  pihakTerkait: string;
  kronologi: string;
  bukti: string[];
}

export function buildChronologyReport(input: ChronologyInput): string {
  const alias = input.alias.trim() || 'Anonim / Nama Samaran';
  const tanggal = input.tanggalWaktu.trim() || '(Belum diisi)';
  const lokasi = input.lokasi.trim() || '(Belum diisi)';
  const pihak = input.pihakTerkait.trim() || '(Belum diisi)';
  const kronologi =
    input.kronologi.trim() || '(Belum menuliskan uraian kejadian)';
  const buktiLines =
    input.bukti.length > 0
      ? input.bukti.map((b, i) => `  ${i + 1}. ${b}`).join('\n')
      : '  - Belum ada bukti yang dicentang';

  return [
    '=== CATATAN KRONOLOGI & BUKTI (RAHASIA) ===',
    'Dibuat secara lokal di perangkat Anda untuk keperluan pendampingan hukum.',
    '',
    `Nama / Samaran  : ${alias}`,
    `Waktu Kejadian  : ${tanggal}`,
    `Lokasi Kejadian : ${lokasi}`,
    `Pihak / Saksi   : ${pihak}`,
    '',
    'Uraian Kejadian:',
    kronologi,
    '',
    'Daftar Bukti yang Dimiliki:',
    buktiLines,
    '',
    'Catatan Keamanan:',
    '- Simpan salinan file ini hanya di perangkat/akun yang aman.',
    '- Hotline & WhatsApp darurat 24 jam: 0821-3719-2562 | Darurat nasional: 112',
  ].join('\n');
}

export function buildChatHandoffSummary(messages: ChatMessage[]): string {
  const userTurns = messages
    .filter((m) => m.role === 'user' && m.text.trim().length > 0)
    .slice(-4);
  if (userTurns.length === 0) return '';

  const lines = userTurns.map(
    (m, i) => `${i + 1}. ${m.text.trim().slice(0, 260)}`
  );
  return `Ringkasan pertanyaan dari Konsultasi Daring:\n${lines.join('\n')}`;
}

export const ACCOMPANIMENT_STAGES = [
  {
    step: '01',
    title: 'Kontak Aman',
    timing: 'Respons awal cepat',
    detail:
      'Hubungi kami lewat chat konsultasi, formulir rahasia, atau hotline tanpa wajib menyebutkan nama asli.',
  },
  {
    step: '02',
    title: 'Asesmen Risiko',
    timing: 'Prioritas keselamatan',
    detail:
      'Tim memetakan kebutuhan mendesak Anda: tempat aman, layanan medis/visum, atau pencegahan intimidasi.',
  },
  {
    step: '03',
    title: 'Pendampingan',
    timing: 'Hukum & psikologis',
    detail:
      'Pendampingan pemeriksaan aparat, bantuan hukum gratis, konseling trauma-informed, dan dokumentasi bukti.',
  },
  {
    step: '04',
    title: 'Pemulihan & Rujukan',
    timing: 'Berkelanjutan',
    detail:
      'Terhubung dengan kelompok dukungan sebaya, penguatan hak, dan jejaring mitra terpercaya hingga Anda pulih.',
  },
] as const;

export const TRUST_COMMITMENTS = [
  { value: '100% Gratis', label: 'Konsultasi awal & pendampingan tanpa biaya' },
  { value: '24 Jam', label: 'Jalur respons darurat & rujukan perlindungan' },
  { value: '0 Pelacak', label: 'Tanpa cookie iklan, analitik, atau rekam jejak' },
  { value: 'Anonim', label: 'Boleh memakai nama samaran sejak langkah pertama' },
] as const;

export const POCKET_CARD_RIGHTS = [
  'Setiap orang setara di hadapan hukum tanpa diskriminasi (UUD 1945 Ps. 28D ayat 1).',
  'Berhak menanyakan identitas petugas, surat tugas, dan alasan pemeriksaan.',
  'Berhak didampingi penasihat hukum/LBH sebelum memberi keterangan resmi (KUHAP Ps. 54–56).',
  'Berhak membaca BAP dan menolak menandatangani jika isi tidak sesuai fakta.',
] as const;
