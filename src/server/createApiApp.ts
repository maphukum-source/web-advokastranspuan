/// <reference types="node" />
import express from 'express';
import type { Express, Request, Response } from 'express';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import nodemailer from 'nodemailer';
import {
  buildAdvocacySystemInstruction,
  detectUrgentSafetyKeywords,
  sanitizeChatHistory,
  sanitizeUserMessage,
} from '../utils/consultation.ts';
import {
  BASE_DONATION_TOTAL,
  BASE_SUPPORTER_COUNT,
  DONATION_TARGET_AMOUNT,
  normalizeReferenceId,
  sanitizeDonationPledgeInput,
  sanitizeHelpCaseInput,
  toPublicCaseStatus,
  type DonationPledgeRecord,
  type StoredHelpCase,
} from '../utils/caseStore.ts';
import {
  DEFAULT_HELP_RECIPIENT_EMAIL,
  buildHelpEmailContent,
  type EmailNotificationResult,
} from '../utils/helpEmail.ts';
import {
  isModelNotFoundError,
  resolveConsultModelCandidates,
  resolveDataDir,
  supportsThinkingLevel,
} from '../utils/serverConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');

const DATA_DIR = resolveDataDir(PROJECT_ROOT, process.env, os.tmpdir());
const STORE_FILE = path.resolve(DATA_DIR, 'advocacy-store.json');

interface PersistedStore {
  cases: Record<string, StoredHelpCase>;
  donations: DonationPledgeRecord[];
}

let storeWriteChain: Promise<void> = Promise.resolve();

async function readStore(): Promise<PersistedStore> {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    return {
      cases:
        parsed.cases && typeof parsed.cases === 'object' ? parsed.cases : {},
      donations: Array.isArray(parsed.donations) ? parsed.donations : [],
    };
  } catch {
    return { cases: {}, donations: [] };
  }
}

async function mutateStore<T>(
  mutator: (store: PersistedStore) => T
): Promise<T> {
  let result!: T;
  storeWriteChain = storeWriteChain.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const store = await readStore();
    result = mutator(store);
    const tmpFile = `${STORE_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmpFile, STORE_FILE);
  });
  await storeWriteChain;
  return result;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyUpstreamError(err: unknown): {
  status: number;
  code: string;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const statusNum =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;

  if (
    statusNum === 403 ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('403')
  ) {
    return {
      status: 502,
      code: 'AUTH_ERROR',
      message:
        'Layanan konsultasi AI belum terhubung dengan kunci API yang valid. Pastikan GEMINI_API_KEY sudah diatur dengan benar, atau gunakan formulir Ajukan Bantuan di bawah.',
    };
  }
  if (
    statusNum === 429 ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('429')
  ) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message:
        'Layanan konsultasi AI sedang sibuk sementara. Silakan coba beberapa saat lagi atau langsung hubungi hotline darurat kami.',
    };
  }
  if (
    statusNum === 503 ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('overloaded') ||
    raw.includes('503')
  ) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      message:
        'Server asisten konsultasi sedang padat sementara. Silakan coba kirim ulang beberapa detik lagi atau gunakan formulir Ajukan Bantuan.',
    };
  }
  return {
    status: 502,
    code: statusNum ? `UPSTREAM_${statusNum}` : 'UPSTREAM_ERROR',
    message:
      'Maaf, terjadi gangguan saat menghubungi asisten konsultasi. Silakan coba lagi beberapa saat atau gunakan formulir Ajukan Bantuan.',
  };
}

async function dispatchHelpNotificationEmail(
  record: StoredHelpCase
): Promise<EmailNotificationResult> {
  const recipient =
    process.env.HELP_NOTIFICATION_EMAIL?.trim() || DEFAULT_HELP_RECIPIENT_EMAIL;
  const { subject, text, html } = buildHelpEmailContent(record);

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (smtpUser && smtpPass) {
    try {
      const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const port = Number(process.env.SMTP_PORT) || 465;
      const from =
        process.env.SMTP_FROM?.trim() ||
        `Posko Advokasi Transpuan <${smtpUser}>`;

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });

      await transporter.sendMail({
        from,
        to: recipient,
        subject,
        text,
        html,
      });

      return { recipient, status: 'sent' };
    } catch (err) {
      console.error(
        '[api/help-requests] SMTP dispatch failed:',
        err instanceof Error ? err.message : 'unknown error'
      );
      return { recipient, status: 'failed' };
    }
  }

  if (resendKey) {
    try {
      const from =
        process.env.SMTP_FROM?.trim() ||
        'Posko Advokasi <onboarding@resend.dev>';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [recipient],
          subject,
          text,
          html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        return { recipient, status: 'sent' };
      }
      console.error(
        '[api/help-requests] Resend dispatch status:',
        response.status
      );
      return { recipient, status: 'failed' };
    } catch (err) {
      console.error(
        '[api/help-requests] Resend dispatch failed:',
        err instanceof Error ? err.message : 'unknown error'
      );
      return { recipient, status: 'failed' };
    }
  }

  return { recipient, status: 'pending_config' };
}

export interface CreateApiAppOptions {
  /**
   * When deployed as a Vercel Serverless Function at /api/index.ts, also mount
   * the API router at '/' in case the runtime strips the '/api' prefix.
   */
  allowRootPrefix?: boolean;
}

export function createApiApp(options: CreateApiAppOptions = {}): Express {
  const app = express();
  app.disable('x-powered-by');

  // If Vercel's runtime already parsed req.body into an object, mark _body so
  // express.json() does not wait on an already-consumed stream.
  app.use((req, _res, next) => {
    if (
      req.body &&
      typeof req.body === 'object' &&
      !Buffer.isBuffer(req.body) &&
      Object.keys(req.body as Record<string, unknown>).length > 0
    ) {
      (req as Request & { _body?: boolean })._body = true;
    }
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  const router = express.Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Persist anonymous help requests and return privacy-safe reference receipt
  router.post('/help-requests', async (req: Request, res: Response) => {
    const validated = sanitizeHelpCaseInput(req.body);
    if (!validated.valid || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const { nama, topik, kontak, cerita, darurat } = validated.data;
    const token = crypto.randomBytes(3).toString('hex').toUpperCase();
    const referenceId = `ADV-${token}`;
    const alias = nama || 'Sahabat Anonim';
    const createdAt = new Date().toISOString();

    const record: StoredHelpCase = {
      referenceId,
      alias,
      topik,
      kontak,
      cerita,
      darurat,
      status: 'diterima',
      createdAt,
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
        emergencyBanner: darurat
          ? 'Jika Anda dalam bahaya sekarang, segera pindah ke tempat aman dan hubungi 112 atau hotline & WhatsApp darurat 24 jam di 0821-3719-2562.'
          : undefined,
        message:
          emailNotification.status === 'sent'
            ? `Permintaan bantuan Anda berhasil dicatat di posko dan notifikasi otomatis telah dikirim ke ${emailNotification.recipient}. Simpan kode rujukan Anda untuk mengecek progres kapan saja.`
            : 'Permintaan bantuan Anda berhasil dicatat di posko kami. Simpan kode rujukan Anda untuk mengecek status tindak lanjut kapan saja, atau kirim ringkasan langsung lewat WhatsApp / Email posko di bawah.',
      });
    } catch (err) {
      console.error('[api/help-requests] save failed:', err);
      res.status(500).json({
        error:
          'Gagal menyimpan permintaan sementara. Anda dapat langsung menghubungi WhatsApp Hotline 0821-3719-2562.',
      });
    }
  });

  // Privacy-safe case status lookup by exact ADV reference code (strips PII)
  router.get('/help-requests/:refId', async (req: Request, res: Response) => {
    const refId = normalizeReferenceId(req.params.refId);
    if (!refId) {
      res.status(400).json({
        error: 'Format kode rujukan tidak valid. Contoh format: ADV-A1B2C3.',
      });
      return;
    }
    try {
      const store = await readStore();
      const found = store.cases[refId];
      if (!found) {
        res.status(404).json({
          error:
            'Kode rujukan tidak ditemukan. Pastikan penulisan benar atau hubungi Hotline 0821-3719-2562.',
        });
        return;
      }
      res.json({ status: toPublicCaseStatus(found) });
    } catch (err) {
      console.error('[api/help-requests/:refId] read failed:', err);
      res.status(500).json({ error: 'Gagal memeriksa status kode rujukan.' });
    }
  });

  // Transparent community support summary & pledge recording
  router.get('/donations/summary', async (_req: Request, res: Response) => {
    try {
      const store = await readStore();
      const extraTotal = store.donations.reduce((sum, d) => sum + d.amount, 0);
      res.json({
        totalAmount: BASE_DONATION_TOTAL + extraTotal,
        supporterCount: BASE_SUPPORTER_COUNT + store.donations.length,
        targetAmount: DONATION_TARGET_AMOUNT,
        recentPledges: store.donations.slice(-6).reverse(),
      });
    } catch {
      res.json({
        totalAmount: BASE_DONATION_TOTAL,
        supporterCount: BASE_SUPPORTER_COUNT,
        targetAmount: DONATION_TARGET_AMOUNT,
        recentPledges: [],
      });
    }
  });

  router.post('/donations/pledge', async (req: Request, res: Response) => {
    const validated = sanitizeDonationPledgeInput(req.body);
    if (!validated.valid || !validated.data) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const pledge: DonationPledgeRecord = {
      id: `DON-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      donorAlias: validated.data.donorAlias,
      amount: validated.data.amount,
      program: validated.data.program,
      createdAt: new Date().toISOString(),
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
          recentPledges: store.donations.slice(-6).reverse(),
        };
      });
      res.status(201).json({ pledge, summary });
    } catch (err) {
      console.error('[api/donations/pledge] save failed:', err);
      res.status(500).json({ error: 'Gagal mencatat dukungan sementara.' });
    }
  });

  router.post('/consult', async (req: Request, res: Response) => {
    const message = sanitizeUserMessage(req.body?.message);
    if (!message) {
      res.status(400).json({
        error: 'Mohon tuliskan pertanyaan Anda terlebih dahulu.',
      });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Asisten konsultasi daring belum aktif karena kunci GEMINI_API_KEY belum dikonfigurasi di server. Anda tetap dapat menghubungi kami lewat formulir Ajukan Bantuan atau hotline & WhatsApp 0821-3719-2562.',
      });
      return;
    }

    const history = sanitizeChatHistory(req.body?.history);
    const isUrgent = detectUrgentSafetyKeywords(message);

    const contents = [
      ...history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: message }],
      },
    ];

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const modelsToTry = resolveConsultModelCandidates(process.env.GEMINI_MODEL);
    let emittedAny = false;

    const runStreamWithModel = async (model: string): Promise<void> => {
      const config: {
        systemInstruction: string;
        thinkingConfig?: { thinkingLevel: ThinkingLevel };
      } = {
        systemInstruction: buildAdvocacySystemInstruction(),
      };

      if (supportsThinkingLevel(model)) {
        config.thinkingConfig = {
          thinkingLevel: ThinkingLevel.LOW,
        };
      }

      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config,
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          emittedAny = true;
          writeEvent({ type: 'chunk', text });
        }
      }
    };

    try {
      writeEvent({ type: 'meta', isUrgent });

      let lastError: unknown = null;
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

          // If the model isn't available on this API key (404 NOT_FOUND), move
          // directly to the next fallback model without sleeping.
          if (isModelNotFoundError(err) && i < modelsToTry.length - 1) {
            continue;
          }

          // Transient error retry once on the same model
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
        throw lastError ?? new Error('Consultation stream failed');
      }

      if (!emittedAny) {
        writeEvent({
          type: 'error',
          code: 'EMPTY_RESPONSE',
          error:
            'Asisten tidak dapat menyusun jawaban untuk pertanyaan ini. Silakan coba rumuskan kembali atau hubungi tim kami lewat formulir Ajukan Bantuan.',
        });
      } else {
        writeEvent({ type: 'done' });
      }
      res.end();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      console.error('[api/consult] final error:', raw.slice(0, 300));
      const mapped = classifyUpstreamError(err);
      writeEvent({
        type: 'error',
        code: mapped.code,
        error: mapped.message,
      });
      res.end();
    }
  });

  app.use('/api', router);
  if (options.allowRootPrefix) {
    app.use('/', router);
  }

  return app;
}
