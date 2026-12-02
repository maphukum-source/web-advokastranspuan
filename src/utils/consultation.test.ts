import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdvocacySystemInstruction,
  detectUrgentSafetyKeywords,
  parseInlineBold,
  sanitizeChatHistory,
  sanitizeUserMessage,
} from './consultation.ts';

test('detectUrgentSafetyKeywords flags acute danger and ignores benign questions', () => {
  assert.equal(detectUrgentSafetyKeywords('Saya sedang dalam bahaya sekarang'), true);
  assert.equal(detectUrgentSafetyKeywords('Tolong saya dipukul dan diancam dibunuh'), true);
  assert.equal(detectUrgentSafetyKeywords('Saya ingin bunuh diri'), true);
  assert.equal(detectUrgentSafetyKeywords('Apa hak saya jika diperiksa polisi?'), false);
  assert.equal(detectUrgentSafetyKeywords('   '), false);
});

test('sanitizeChatHistory normalizes assistant role to model and caps turn count', () => {
  const raw = Array.from({ length: 16 }, (_, idx) => ({
    role: idx % 2 === 0 ? 'user' : 'assistant',
    text: `  Pesan ke-${idx + 1}  `,
  }));
  const cleaned = sanitizeChatHistory(raw);
  assert.equal(cleaned.length, 12);
  assert.equal(cleaned[0].text, 'Pesan ke-5');
  assert.equal(cleaned[1].role, 'model');
  assert.equal(sanitizeChatHistory('bukan-array').length, 0);
});

test('sanitizeUserMessage trims whitespace and rejects empty input', () => {
  assert.equal(sanitizeUserMessage('   '), null);
  assert.equal(sanitizeUserMessage(123), null);
  assert.equal(sanitizeUserMessage('  Halo, butuh info hukum  '), 'Halo, butuh info hukum');
});

test('buildAdvocacySystemInstruction includes website services, UUD 1945, and 112 safety guidance', () => {
  const prompt = buildAdvocacySystemInstruction();
  assert.ok(prompt.includes('Advokasi Transpuan & Kelompok Tertindas'));
  assert.ok(prompt.includes('Pasal 28D ayat (1)'));
  assert.ok(prompt.includes('112'));
  assert.ok(prompt.includes('0821-3719-2562'));
  assert.ok(prompt.includes('Keluar cepat'));
});

test('parseInlineBold splits bold markers cleanly without raw HTML', () => {
  const segments = parseInlineBold('Hubungi **112** atau **hotline darurat** segera.');
  assert.deepEqual(segments, [
    { text: 'Hubungi ', bold: false },
    { text: '112', bold: true },
    { text: ' atau ', bold: false },
    { text: 'hotline darurat', bold: true },
    { text: ' segera.', bold: false },
  ]);
});
