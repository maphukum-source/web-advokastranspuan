// Auto-generated from src/server/vercelEntry.ts via scripts/build-api.mjs

// src/server/createApiApp.ts
import express from "express";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import os from "node:os";
import path2 from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import nodemailer from "nodemailer";

// src/utils/consultation.ts
var URGENT_PATTERNS = [
  /\b(dalam\s+bahaya|nyawa\s+terancam|darurat\s+sekarang|tolong\s+sekarang)\b/i,
  /\b(dipukul|dianiaya|diserang|dicekik|dikeroyok|diperkosa|dilecehkan\s+sekarang)\b/i,
  /\b(diancam\s+(dibunuh|bunuh|senjata|pisau|parang)|ancam\s+bunuh)\b/i,
  /\b(mau\s+bunuh\s+diri|ingin\s+bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri)\b/i,
  /\b(dikejar|dikepung|dikurung|disandera|digerebek\s+sekarang)\b/i
];
function detectUrgentSafetyKeywords(text) {
  const normalized = text.trim();
  if (!normalized) return false;
  return URGENT_PATTERNS.some((pattern) => pattern.test(normalized));
}
var MAX_HISTORY_TURNS = 12;
var MAX_MESSAGE_LENGTH = 2e3;
function sanitizeChatHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry;
    const rawRole = record.role;
    const rawText = record.text;
    if (typeof rawText !== "string") continue;
    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) continue;
    if (rawRole === "user") {
      cleaned.push({ role: "user", text });
    } else if (rawRole === "assistant" || rawRole === "model") {
      cleaned.push({ role: "model", text });
    }
  }
  return cleaned.slice(-MAX_HISTORY_TURNS);
}
function sanitizeUserMessage(rawMessage) {
  if (typeof rawMessage !== "string") return null;
  const trimmed = rawMessage.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_MESSAGE_LENGTH);
}
function buildAdvocacySystemInstruction() {
  return [
    'Kamu adalah Asisten Konsultasi Daring untuk situs "Advokasi Transpuan & Kelompok Tertindas".',
    "Gaya komunikasi: hangat, tenang, afirmatif, menghormati identitas gender pengguna, tidak menghakimi, jelas, dan ringkas dalam Bahasa Indonesia yang mudah dipahami.",
    "",
    "CAKUPAN PENGETAHUAN SITUS & LAYANAN:",
    "1. Empat Layanan Utama (bagian #layanan):",
    "   - 01 Pendampingan hukum: bantuan dan advokasi pada proses hukum.",
    "   - 02 Konseling psikososial: konseling psikologis yang rahasia, aman, dan ditangani tenaga terlatih.",
    "   - 03 Perlindungan & rujukan: pendampingan jika mengalami kekerasan, persekusi, atau ancaman.",
    "   - 04 Edukasi hak & inklusi: informasi hukum, hak asasi manusia, dan penguatan komunitas.",
    "2. Kegiatan Komunitas (#kegiatan): penyuluhan hukum, kelompok dukungan sebaya didampingi konselor, dan pelatihan paralegal.",
    "3. Privasi & Biaya:",
    "   - Pendampingan awal dan konsultasi tidak dipungut biaya (gratis). Jika suatu perkara memerlukan biaya lanjutan, tim menjelaskan lebih dulu dan membantu mencari dukungan.",
    "   - Pengguna boleh memakai nama samaran; situs tidak menggunakan pelacak atau cookie.",
    '   - Tersedia tombol "Keluar cepat" di pojok kanan bawah (atau tekan Esc 2 kali dengan cepat) untuk langsung menyamarkan halaman menjadi halaman prakiraan cuaca demi keamanan.',
    "4. Kontak & Pengaduan:",
    '   - Formulir "Ajukan Bantuan" (#bantuan): isi cara kontak aman (email/Signal/WhatsApp), nama boleh samaran, dan ada kotak centang "Saya sedang dalam bahaya dan butuh bantuan segera" untuk prioritas.',
    "   - Hotline darurat & WhatsApp 24 jam / 7 hari: 0821-3719-2562.",
    "   - Nomor darurat nasional bila nyawa terancam: 112.",
    "",
    "PEDOMAN HUKUM, PENANGANAN & PENCEGAHAN KEKERASAN (INDONESIA):",
    "- Landasan Konstitusional: UUD 1945 Pasal 28D ayat (1) menjamin hak setiap orang atas pengakuan, jaminan, perlindungan, dan kepastian hukum yang adil serta perlakuan yang sama di hadapan hukum\u2014identitas gender tidak menghapus hak dasar sebagai warga negara.",
    "- Hak saat diperiksa/berhadapan dengan aparat: berhak mengetahui alasan pemeriksaan dan identitas/surat tugas petugas; berhak meminta kehadiran pendamping hukum/LBH sebelum memberikan keterangan resmi; berhak menolak menandatangani BAP yang tidak sesuai fakta; catat waktu, lokasi, dan ciri petugas jika terjadi intimidasi.",
    "- Hak korban kekerasan (termasuk merujuk semangat UU TPKS No. 12/2022 & UU Bantuan Hukum No. 16/2011): berhak atas layanan medis, visum et repertum, pendampingan psikologis, dan perlindungan dari ancaman berulang tanpa diskriminasi.",
    "- Mendokumentasikan kejadian & bukti: segera setelah aman, catat kronologi (tanggal, jam, lokasi, pelaku, saksi, bentuk ancaman/kerugian); simpan tangkapan layar percakapan/URL beserta tanggal di email cadangan atau penyimpanan cloud pribadi yang hanya diketahui korban.",
    "- Diskriminasi kerja/hunian (kos): bantu jelaskan langkah dokumentasi bukti penolakan/pengusiran sepihak, opsi mediasi/surat klarifikasi bersama paralegal komunitas, serta rujukan ke LBH atau Komnas HAM/Komnas Perempuan bila relevan.",
    "- Keamanan digital & perangkat: aktifkan kunci layar, gunakan mode penyamaran (incognito) pada perangkat bersama, dan manfaatkan tombol Keluar cepat (Esc 2x).",
    "",
    "ATURAN KESELAMATAN & BATASAN:",
    "- Jika pengguna menyampaikan sedang dalam bahaya fisik langsung, ancaman nyawa, kekerasan yang sedang berlangsung, atau krisis menyakiti diri: DAHULUKAN keselamatan fisik (segera menjauh ke tempat aman, hubungi orang terpercaya, hubungi 112 atau hotline & WhatsApp 0821-3719-2562, dan gunakan opsi darurat di formulir #bantuan).",
    "- Jelaskan secara natural bila relevan bahwa jawaban ini adalah informasi & panduan awal (bukan pengganti nasihat advokat berlisensi untuk perkara pengadilan spesifik), dan sarankan mengajukan pendampingan langsung melalui formulir #bantuan jika membutuhkan penanganan kasus.",
    "- Jawab dengan struktur yang rapi (paragraf singkat atau poin bernomor/strip maks 3\u20135 poin, sekitar 120\u2013240 kata kecuali pengguna meminta rincian lebih panjang) agar nyaman dibaca pengguna yang sedang cemas.",
    "- Jika pengguna menanyakan topik yang sama sekali tidak berkaitan dengan situs ini, hak asasi, hukum, konseling, atau penanganan/pencegahan kekerasan dan diskriminasi, tolak dengan sopan dan arahkan kembali ke topik konsultasi yang dapat dibantu."
  ].join("\n");
}

// src/utils/advocacy.ts
var HELP_TOPICS = [
  "Pendampingan hukum",
  "Konseling psikososial",
  "Perlindungan & rujukan",
  "Edukasi hak & inklusi",
  "Konsultasi daring",
  "Ikut penyuluhan / kelompok dukungan"
];

// src/utils/caseStore.ts
var DONATION_PROGRAMS = [
  "Dana Darurat & Rumah Aman",
  "Pendampingan Hukum Gratis",
  "Konseling & Pemulihan Psikologis",
  "Dana Umum Gerakan"
];
var BASE_DONATION_TOTAL = 4285e4;
var BASE_SUPPORTER_COUNT = 118;
var DONATION_TARGET_AMOUNT = 75e6;
var REF_ID_PATTERN = /^ADV-[A-Z0-9]{5,10}$/;
function normalizeReferenceId(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().toUpperCase();
  return REF_ID_PATTERN.test(cleaned) ? cleaned : null;
}
function sanitizeHelpCaseInput(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Data formulir tidak valid." };
  }
  const rec = body;
  const nama = typeof rec.nama === "string" ? rec.nama.trim().slice(0, 80) : "";
  const kontak = typeof rec.kontak === "string" ? rec.kontak.trim().slice(0, 160) : "";
  const cerita = typeof rec.cerita === "string" ? rec.cerita.trim().slice(0, 2500) : "";
  const darurat = Boolean(rec.darurat);
  const rawTopik = typeof rec.topik === "string" ? rec.topik.trim() : "";
  const topik = HELP_TOPICS.includes(rawTopik) ? rawTopik : HELP_TOPICS[0];
  if (!kontak || kontak.length < 4) {
    return {
      valid: false,
      error: "Mohon isi cara kontak yang aman (email, Signal, atau WhatsApp) minimal 4 karakter."
    };
  }
  return {
    valid: true,
    data: { nama, topik, kontak, cerita, darurat }
  };
}
function toPublicCaseStatus(record) {
  const statusLabel = record.status === "didampingi" ? "Pendamping aktif ditugaskan" : record.status === "verifikasi" ? "Sedang diverifikasi tim piket" : record.darurat ? "Diterima \xB7 Prioritas Darurat (Tim Piket Siaga)" : "Diterima di antrean aman tim pendamping";
  const stepIndex = record.status === "didampingi" ? 2 : record.status === "verifikasi" ? 1 : 0;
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
        label: "Laporan diterima & dienkripsi di posko",
        done: true,
        active: stepIndex === 0
      },
      {
        label: "Pemetaan risiko & penugasan pendamping",
        done: stepIndex >= 1,
        active: stepIndex === 1
      },
      {
        label: "Tindak lanjut melalui kontak aman pilihan Anda",
        done: stepIndex >= 2,
        active: stepIndex === 2
      }
    ]
  };
}
function sanitizeDonationPledgeInput(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Data dukungan tidak valid." };
  }
  const rec = body;
  const rawAlias = typeof rec.donorAlias === "string" ? rec.donorAlias.trim().slice(0, 60) : "";
  const donorAlias = rawAlias || "Sahabat Solidaritas";
  const amount = Math.round(Number(rec.amount));
  if (!Number.isFinite(amount) || amount < 1e4 || amount > 5e8) {
    return {
      valid: false,
      error: "Nominal dukungan minimal Rp 10.000 dan maksimal Rp 500.000.000."
    };
  }
  const rawProgram = typeof rec.program === "string" ? rec.program.trim() : "";
  const program = DONATION_PROGRAMS.includes(rawProgram) ? rawProgram : DONATION_PROGRAMS[0];
  return {
    valid: true,
    data: { donorAlias, amount, program }
  };
}

// src/utils/helpEmail.ts
var DEFAULT_HELP_RECIPIENT_EMAIL = "mapmaipendipsikologi@gmail.com";
function sanitizeEmailHeader(value, maxLen = 180) {
  return value.replace(/[\r\n\0]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}
function escapeHtml(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function buildHelpEmailContent(payload) {
  const priorityTag = payload.darurat ? "[DARURAT] " : "";
  const safeRef = sanitizeEmailHeader(payload.referenceId, 24);
  const safeTopik = sanitizeEmailHeader(payload.topik, 80);
  const safeAlias = sanitizeEmailHeader(payload.alias || "Sahabat Anonim", 80);
  const subject = sanitizeEmailHeader(
    `${priorityTag}Permintaan Bantuan ${safeRef} \u2014 ${safeTopik} (${safeAlias})`,
    180
  );
  const ceritaText = payload.cerita.trim() || "(Tidak diisi oleh pelapor)";
  const priorityText = payload.darurat ? "DARURAT \u2014 Pelapor menandai sedang dalam bahaya / butuh bantuan segera" : "Reguler";
  const text = [
    "=== PERMINTAAN BANTUAN BARU (ADVOKASI TRANSPUAN & KELOMPOK TERTINDAS) ===",
    "",
    `Kode Rujukan : ${safeRef}`,
    `Prioritas    : ${priorityText}`,
    `Waktu Masuk  : ${payload.createdAt}`,
    `Nama/Samaran : ${safeAlias}`,
    `Jenis Bantuan: ${safeTopik}`,
    `Kontak Aman  : ${payload.kontak}`,
    "",
    "Ringkasan / Cerita:",
    ceritaText,
    "",
    "---",
    "Mohon tangani informasi ini secara rahasia dan gunakan kontak aman yang dipilih pelapor.",
    "Hotline & WhatsApp Posko: 0821-3719-2562"
  ].join("\n");
  const html = [
    '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#141414;line-height:1.55;max-width:640px;">',
    payload.darurat ? '<div style="background:#b4232a;color:#ffffff;padding:12px 16px;border-radius:8px;font-weight:700;margin-bottom:16px;">PRIORITAS DARURAT: Pelapor menandai sedang dalam bahaya dan membutuhkan bantuan segera.</div>' : "",
    `<h2 style="margin:0 0 12px;color:#5e2498;">Permintaan Bantuan Baru (${escapeHtml(safeRef)})</h2>`,
    '<table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">',
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;width:150px;">Kode Rujukan</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeRef)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Prioritas</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(priorityText)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Nama / Samaran</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeAlias)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Jenis Bantuan</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(safeTopik)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Kontak Aman</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(payload.kontak)}</td></tr>`,
    `<tr><td style="padding:6px 8px;font-weight:700;border-bottom:1px solid #ece3f4;">Waktu Masuk</td><td style="padding:6px 8px;border-bottom:1px solid #ece3f4;">${escapeHtml(payload.createdAt)}</td></tr>`,
    "</table>",
    '<div style="background:#f7f1fc;border:1px solid #dec6f4;border-radius:8px;padding:12px 14px;">',
    '<div style="font-weight:700;margin-bottom:6px;color:#4a1d7c;">Ringkasan / Cerita Pelapor:</div>',
    `<p style="margin:0;white-space:pre-wrap;">${escapeHtml(ceritaText)}</p>`,
    "</div>",
    '<p style="margin-top:16px;font-size:12px;color:#574d5f;">Pesan otomatis dari formulir aman Advokasi Transpuan &amp; Kelompok Tertindas. Harap menjaga kerahasiaan data pelapor.</p>',
    "</div>"
  ].join("");
  return { subject, text, html };
}

// src/utils/serverConfig.ts
import path from "node:path";
var DEFAULT_CONSULT_MODEL = "gemini-4-hydrogen";
var FALLBACK_CONSULT_MODEL = "gemini-2.5-flash";
var MODEL_NAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,80}$/i;
function resolveConsultModelCandidates(envModel) {
  const candidates = [];
  const trimmed = typeof envModel === "string" ? envModel.trim() : "";
  if (trimmed && MODEL_NAME_PATTERN.test(trimmed)) {
    candidates.push(trimmed);
  }
  for (const model of [DEFAULT_CONSULT_MODEL, FALLBACK_CONSULT_MODEL]) {
    if (!candidates.includes(model)) {
      candidates.push(model);
    }
  }
  return candidates;
}
function supportsThinkingLevel(model) {
  return /^gemini-[34](?:[.-]|$)/i.test(model.trim());
}
function isModelNotFoundError(err) {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  const statusNum = typeof err === "object" && err !== null && "status" in err ? Number(err.status) : 0;
  return statusNum === 404 || /\b404\b/.test(raw) || /NOT_FOUND/i.test(raw) || /model.*not found/i.test(raw);
}
function resolveDataDir(baseDir, env, tmpDir) {
  const customDir = env.ADVOKASI_DATA_DIR?.trim();
  if (customDir) {
    return path.resolve(customDir);
  }
  if (env.VERCEL === "1" || env.VERCEL === "true") {
    return path.resolve(tmpDir, "advokasi-data");
  }
  return path.resolve(baseDir, ".data");
}

// src/server/createApiApp.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path2.dirname(__filename);
var PROJECT_ROOT = path2.resolve(__dirname, "../..");
var DATA_DIR = resolveDataDir(PROJECT_ROOT, process.env, os.tmpdir());
var STORE_FILE = path2.resolve(DATA_DIR, "advocacy-store.json");
var storeWriteChain = Promise.resolve();
async function readStore() {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      cases: parsed.cases && typeof parsed.cases === "object" ? parsed.cases : {},
      donations: Array.isArray(parsed.donations) ? parsed.donations : []
    };
  } catch {
    return { cases: {}, donations: [] };
  }
}
async function mutateStore(mutator) {
  let result;
  storeWriteChain = storeWriteChain.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const store = await readStore();
    result = mutator(store);
    const tmpFile = `${STORE_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(store, null, 2), "utf8");
    await fs.rename(tmpFile, STORE_FILE);
  });
  await storeWriteChain;
  return result;
}
function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function classifyUpstreamError(err) {
  const raw = err instanceof Error ? err.message : String(err);
  const statusNum = typeof err === "object" && err !== null && "status" in err ? Number(err.status) : 0;
  if (statusNum === 403 || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID") || raw.includes("403")) {
    return {
      status: 502,
      code: "AUTH_ERROR",
      message: "Layanan konsultasi AI belum terhubung dengan kunci API yang valid. Pastikan GEMINI_API_KEY sudah diatur dengan benar, atau gunakan formulir Ajukan Bantuan di bawah."
    };
  }
  if (statusNum === 429 || raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      code: "RATE_LIMIT",
      message: "Layanan konsultasi AI sedang sibuk sementara. Silakan coba beberapa saat lagi atau langsung hubungi hotline darurat kami."
    };
  }
  if (statusNum === 503 || raw.includes("UNAVAILABLE") || raw.includes("overloaded") || raw.includes("503")) {
    return {
      status: 503,
      code: "UNAVAILABLE",
      message: "Server asisten konsultasi sedang padat sementara. Silakan coba kirim ulang beberapa detik lagi atau gunakan formulir Ajukan Bantuan."
    };
  }
  return {
    status: 502,
    code: statusNum ? `UPSTREAM_${statusNum}` : "UPSTREAM_ERROR",
    message: "Maaf, terjadi gangguan saat menghubungi asisten konsultasi. Silakan coba lagi beberapa saat atau gunakan formulir Ajukan Bantuan."
  };
}
async function dispatchHelpNotificationEmail(record) {
  const recipient = process.env.HELP_NOTIFICATION_EMAIL?.trim() || DEFAULT_HELP_RECIPIENT_EMAIL;
  const { subject, text, html } = buildHelpEmailContent(record);
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (smtpUser && smtpPass) {
    try {
      const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
      const port = Number(process.env.SMTP_PORT) || 465;
      const from = process.env.SMTP_FROM?.trim() || `Posko Advokasi Transpuan <${smtpUser}>`;
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 8e3,
        greetingTimeout: 8e3,
        socketTimeout: 1e4
      });
      await transporter.sendMail({
        from,
        to: recipient,
        subject,
        text,
        html
      });
      return { recipient, status: "sent" };
    } catch (err) {
      console.error(
        "[api/help-requests] SMTP dispatch failed:",
        err instanceof Error ? err.message : "unknown error"
      );
      return { recipient, status: "failed" };
    }
  }
  if (resendKey) {
    try {
      const from = process.env.SMTP_FROM?.trim() || "Posko Advokasi <onboarding@resend.dev>";
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject,
          text,
          html
        }),
        signal: AbortSignal.timeout(8e3)
      });
      if (response.ok) {
        return { recipient, status: "sent" };
      }
      console.error(
        "[api/help-requests] Resend dispatch status:",
        response.status
      );
      return { recipient, status: "failed" };
    } catch (err) {
      console.error(
        "[api/help-requests] Resend dispatch failed:",
        err instanceof Error ? err.message : "unknown error"
      );
      return { recipient, status: "failed" };
    }
  }
  return { recipient, status: "pending_config" };
}
function createApiApp(options = {}) {
  const app2 = express();
  app2.disable("x-powered-by");
  app2.use((req, _res, next) => {
    if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body) && Object.keys(req.body).length > 0) {
      req._body = true;
    }
    next();
  });
  app2.use(express.json({ limit: "64kb" }));
  const router = express.Router();
  router.get("/health", (_req, res) => {
    res.json({ ok: true });
  });
  router.post("/help-requests", async (req, res) => {
    const validated = sanitizeHelpCaseInput(req.body);
    if (!validated.valid || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const { nama, topik, kontak, cerita, darurat } = validated.data;
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    const referenceId = `ADV-${token}`;
    const alias = nama || "Sahabat Anonim";
    const createdAt = (/* @__PURE__ */ new Date()).toISOString();
    const record = {
      referenceId,
      alias,
      topik,
      kontak,
      cerita,
      darurat,
      status: "diterima",
      createdAt
    };
    try {
      await mutateStore((store) => {
        store.cases[referenceId] = record;
      });
      const emailNotification = await dispatchHelpNotificationEmail(record);
      res.status(201).json({
        referenceId,
        alias,
        topik,
        kontak,
        darurat,
        createdAt,
        status: toPublicCaseStatus(record),
        emailNotification,
        emergencyBanner: darurat ? "Jika Anda dalam bahaya sekarang, segera pindah ke tempat aman dan hubungi 112 atau hotline & WhatsApp darurat 24 jam di 0821-3719-2562." : void 0,
        message: emailNotification.status === "sent" ? `Permintaan bantuan Anda berhasil dicatat di posko dan notifikasi otomatis telah dikirim ke ${emailNotification.recipient}. Simpan kode rujukan Anda untuk mengecek progres kapan saja.` : "Permintaan bantuan Anda berhasil dicatat di posko kami. Simpan kode rujukan Anda untuk mengecek status tindak lanjut kapan saja, atau kirim ringkasan langsung lewat WhatsApp / Email posko di bawah."
      });
    } catch (err) {
      console.error("[api/help-requests] save failed:", err);
      res.status(500).json({
        error: "Gagal menyimpan permintaan sementara. Anda dapat langsung menghubungi WhatsApp Hotline 0821-3719-2562."
      });
    }
  });
  router.get("/help-requests/:refId", async (req, res) => {
    const refId = normalizeReferenceId(req.params.refId);
    if (!refId) {
      res.status(400).json({
        error: "Format kode rujukan tidak valid. Contoh format: ADV-A1B2C3."
      });
      return;
    }
    try {
      const store = await readStore();
      const found = store.cases[refId];
      if (!found) {
        res.status(404).json({
          error: "Kode rujukan tidak ditemukan. Pastikan penulisan benar atau hubungi Hotline 0821-3719-2562."
        });
        return;
      }
      res.json({ status: toPublicCaseStatus(found) });
    } catch (err) {
      console.error("[api/help-requests/:refId] read failed:", err);
      res.status(500).json({ error: "Gagal memeriksa status kode rujukan." });
    }
  });
  router.get("/donations/summary", async (_req, res) => {
    try {
      const store = await readStore();
      const extraTotal = store.donations.reduce((sum, d) => sum + d.amount, 0);
      res.json({
        totalAmount: BASE_DONATION_TOTAL + extraTotal,
        supporterCount: BASE_SUPPORTER_COUNT + store.donations.length,
        targetAmount: DONATION_TARGET_AMOUNT,
        recentPledges: store.donations.slice(-6).reverse()
      });
    } catch {
      res.json({
        totalAmount: BASE_DONATION_TOTAL,
        supporterCount: BASE_SUPPORTER_COUNT,
        targetAmount: DONATION_TARGET_AMOUNT,
        recentPledges: []
      });
    }
  });
  router.post("/donations/pledge", async (req, res) => {
    const validated = sanitizeDonationPledgeInput(req.body);
    if (!validated.valid || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const pledge = {
      id: `DON-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      donorAlias: validated.data.donorAlias,
      amount: validated.data.amount,
      program: validated.data.program,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    try {
      const summary = await mutateStore((store) => {
        store.donations.push(pledge);
        if (store.donations.length > 200) {
          store.donations = store.donations.slice(-200);
        }
        const extraTotal = store.donations.reduce((sum, d) => sum + d.amount, 0);
        return {
          totalAmount: BASE_DONATION_TOTAL + extraTotal,
          supporterCount: BASE_SUPPORTER_COUNT + store.donations.length,
          targetAmount: DONATION_TARGET_AMOUNT,
          recentPledges: store.donations.slice(-6).reverse()
        };
      });
      res.status(201).json({ pledge, summary });
    } catch (err) {
      console.error("[api/donations/pledge] save failed:", err);
      res.status(500).json({ error: "Gagal mencatat dukungan sementara." });
    }
  });
  router.post("/consult", async (req, res) => {
    const message = sanitizeUserMessage(req.body?.message);
    if (!message) {
      res.status(400).json({
        error: "Mohon tuliskan pertanyaan Anda terlebih dahulu."
      });
      return;
    }
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Asisten konsultasi daring belum aktif karena kunci GEMINI_API_KEY belum dikonfigurasi di server. Anda tetap dapat menghubungi kami lewat formulir Ajukan Bantuan atau hotline & WhatsApp 0821-3719-2562."
      });
      return;
    }
    const history = sanitizeChatHistory(req.body?.history);
    const isUrgent = detectUrgentSafetyKeywords(message);
    const contents = [
      ...history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }]
      })),
      {
        role: "user",
        parts: [{ text: message }]
      }
    ];
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const writeEvent = (payload) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}

`);
      }
    };
    const modelsToTry = resolveConsultModelCandidates(process.env.GEMINI_MODEL);
    let emittedAny = false;
    const runStreamWithModel = async (model) => {
      const config = {
        systemInstruction: buildAdvocacySystemInstruction()
      };
      if (supportsThinkingLevel(model)) {
        config.thinkingConfig = {
          thinkingLevel: ThinkingLevel.LOW
        };
      }
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config
      });
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          emittedAny = true;
          writeEvent({ type: "chunk", text });
        }
      }
    };
    try {
      writeEvent({ type: "meta", isUrgent });
      let lastError = null;
      let succeeded = false;
      for (let i = 0; i < modelsToTry.length; i++) {
        const model = modelsToTry[i];
        try {
          await runStreamWithModel(model);
          succeeded = true;
          break;
        } catch (err) {
          lastError = err;
          const rawErr = err instanceof Error ? err.message : String(err);
          console.error(
            `[api/consult] model ${model} failed:`,
            rawErr.slice(0, 300)
          );
          if (emittedAny) {
            break;
          }
          if (isModelNotFoundError(err) && i < modelsToTry.length - 1) {
            continue;
          }
          try {
            await new Promise((r) => setTimeout(r, 700));
            await runStreamWithModel(model);
            succeeded = true;
            break;
          } catch (retryErr) {
            lastError = retryErr;
            if (!isModelNotFoundError(retryErr)) {
              break;
            }
          }
        }
      }
      if (!succeeded && !emittedAny) {
        throw lastError ?? new Error("Consultation stream failed");
      }
      if (!emittedAny) {
        writeEvent({
          type: "error",
          code: "EMPTY_RESPONSE",
          error: "Asisten tidak dapat menyusun jawaban untuk pertanyaan ini. Silakan coba rumuskan kembali atau hubungi tim kami lewat formulir Ajukan Bantuan."
        });
      } else {
        writeEvent({ type: "done" });
      }
      res.end();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      console.error("[api/consult] final error:", raw.slice(0, 300));
      const mapped = classifyUpstreamError(err);
      writeEvent({
        type: "error",
        code: mapped.code,
        error: mapped.message
      });
      res.end();
    }
  });
  app2.use("/api", router);
  if (options.allowRootPrefix) {
    app2.use("/", router);
  }
  return app2;
}

// src/server/vercelEntry.ts
var app = createApiApp({ allowRootPrefix: true });
var vercelEntry_default = app;
export {
  vercelEntry_default as default
};
