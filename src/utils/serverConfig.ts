import path from 'node:path';

export const DEFAULT_CONSULT_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_CONSULT_MODEL = 'gemini-2.5-flash';

const MODEL_NAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,80}$/i;

/**
 * Returns an ordered, deduplicated list of Gemini models to try for /api/consult.
 * Primary model uses GEMINI_MODEL if configured, otherwise gemini-4-hydrogen,
 * with automatic fallback to gemini-2.5-flash when an external/Vercel API key
 * returns 404 NOT_FOUND for the primary model.
 */
export function resolveConsultModelCandidates(envModel?: string): string[] {
  const candidates: string[] = [];
  const trimmed = typeof envModel === 'string' ? envModel.trim() : '';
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

/**
 * thinkingLevel is only supported by Gemini 3 and Gemini 4 series models.
 */
export function supportsThinkingLevel(model: string): boolean {
  return /^gemini-[34](?:[.-]|$)/i.test(model.trim());
}

/**
 * Detects upstream Gemini 404 / NOT_FOUND model availability errors so we can
 * fall back cleanly without masking invalid-key (403) or quota (429) errors.
 */
export function isModelNotFoundError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const statusNum =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;

  return (
    statusNum === 404 ||
    /\b404\b/.test(raw) ||
    /NOT_FOUND/i.test(raw) ||
    /model.*not found/i.test(raw)
  );
}

/**
 * Resolves a writable data directory. Vercel serverless deployments mount the
 * project directory as read-only, so we use os.tmpdir() there while keeping
 * .data inside the workspace locally and on Cloud Run.
 */
export function resolveDataDir(
  baseDir: string,
  env: { VERCEL?: string; ADVOKASI_DATA_DIR?: string },
  tmpDir: string
): string {
  const customDir = env.ADVOKASI_DATA_DIR?.trim();
  if (customDir) {
    return path.resolve(customDir);
  }
  if (env.VERCEL === '1' || env.VERCEL === 'true') {
    return path.resolve(tmpDir, 'advokasi-data');
  }
  return path.resolve(baseDir, '.data');
}
