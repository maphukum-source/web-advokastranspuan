import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  DEFAULT_CONSULT_MODEL,
  FALLBACK_CONSULT_MODEL,
  isModelNotFoundError,
  resolveConsultModelCandidates,
  resolveDataDir,
  supportsThinkingLevel,
} from './serverConfig.ts';

test('resolveConsultModelCandidates prioritizes default then fallback without duplicates', () => {
  assert.deepEqual(resolveConsultModelCandidates(), [
    DEFAULT_CONSULT_MODEL,
    FALLBACK_CONSULT_MODEL,
  ]);
  assert.deepEqual(resolveConsultModelCandidates('gemini-2.5-flash'), [
    'gemini-2.5-flash',
    DEFAULT_CONSULT_MODEL,
  ]);
  assert.deepEqual(resolveConsultModelCandidates('gemini-3.1-flash-lite'), [
    'gemini-3.1-flash-lite',
    DEFAULT_CONSULT_MODEL,
    FALLBACK_CONSULT_MODEL,
  ]);
});

test('resolveConsultModelCandidates ignores invalid model strings', () => {
  assert.deepEqual(resolveConsultModelCandidates('   '), [
    DEFAULT_CONSULT_MODEL,
    FALLBACK_CONSULT_MODEL,
  ]);
  assert.deepEqual(resolveConsultModelCandidates('bad model name!'), [
    DEFAULT_CONSULT_MODEL,
    FALLBACK_CONSULT_MODEL,
  ]);
});

test('supportsThinkingLevel only returns true for Gemini 3 and Gemini 4 series', () => {
  assert.equal(supportsThinkingLevel('gemini-4-hydrogen'), true);
  assert.equal(supportsThinkingLevel('gemini-3.1-flash-lite'), true);
  assert.equal(supportsThinkingLevel('gemini-2.5-flash'), false);
});

test('isModelNotFoundError distinguishes 404 model errors from auth and quota errors', () => {
  assert.equal(
    isModelNotFoundError(new Error('404 NOT_FOUND: models/gemini-4-hydrogen is not found')),
    true
  );
  assert.equal(isModelNotFoundError({ status: 404, message: 'Not Found' }), true);
  assert.equal(isModelNotFoundError({ status: 403, message: 'PERMISSION_DENIED' }), false);
  assert.equal(isModelNotFoundError({ status: 429, message: 'RESOURCE_EXHAUSTED' }), false);
});

test('resolveDataDir uses tmpDir on Vercel and .data locally', () => {
  assert.equal(
    resolveDataDir('/var/task', { VERCEL: '1' }, '/tmp'),
    path.resolve('/tmp', 'advokasi-data')
  );
  assert.equal(
    resolveDataDir('/app/applet', {}, '/tmp'),
    path.resolve('/app/applet', '.data')
  );
});
