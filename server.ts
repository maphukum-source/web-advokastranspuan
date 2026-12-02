/// <reference types="node" />
import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildAdvocacySystemInstruction,
  detectUrgentSafetyKeywords,
  sanitizeChatHistory,
  sanitizeUserMessage,
} from './src/utils/consultation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CONSULT_MODEL = 'gemini-4-hydrogen';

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
        'Layanan konsultasi AI belum terhubung dengan kunci API yang valid. Silakan periksa pengaturan API key di panel Settings > Secrets, atau gunakan formulir Ajukan Bantuan di bawah.',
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/consult', async (req: Request, res: Response) => {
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
          'Asisten konsultasi daring belum aktif karena kunci Gemini API belum dikonfigurasi di Settings > Secrets. Anda tetap dapat menghubungi kami lewat formulir Ajukan Bantuan atau hotline 0800-0000-000.',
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
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    let emittedAny = false;
    const runStream = async (): Promise<void> => {
      const stream = await ai.models.generateContentStream({
        model: CONSULT_MODEL,
        contents,
        config: {
          systemInstruction: buildAdvocacySystemInstruction(),
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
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

      try {
        await runStream();
      } catch (firstErr) {
        const rawFirst =
          firstErr instanceof Error ? firstErr.message : String(firstErr);
        console.error('[api/consult] attempt 1 failed:', rawFirst.slice(0, 300));
        // Only retry automatically if nothing was streamed yet
        if (!emittedAny) {
          await new Promise((r) => setTimeout(r, 700));
          await runStream();
        } else {
          throw firstErr;
        }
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

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Advokasi server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
