import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SAFE_DIRECTORY,
  TRIAGE_SCENARIOS,
  buildChatHandoffSummary,
  buildChronologyReport,
  filterSafeDirectory,
} from './toolkit.ts';

test('TRIAGE_SCENARIOS contains 4 complete scenarios with legal basis and steps', () => {
  assert.equal(TRIAGE_SCENARIOS.length, 4);
  for (const scenario of TRIAGE_SCENARIOS) {
    assert.ok(scenario.steps.length >= 3);
    assert.ok(scenario.legalBasis.length >= 2);
    assert.ok(scenario.chatPrompt.length > 20);
  }
});

test('filterSafeDirectory filters by region, category, and search text', () => {
  const all = filterSafeDirectory(SAFE_DIRECTORY, 'Semua', 'Semua', '');
  assert.equal(all.length, SAFE_DIRECTORY.length);

  const jabodetabekLaw = filterSafeDirectory(
    SAFE_DIRECTORY,
    'Jabodetabek',
    'Bantuan Hukum',
    ''
  );
  assert.equal(jabodetabekLaw.length, 1);
  assert.equal(jabodetabekLaw[0].id, 'res-lbh-jakarta');

  const visumSearch = filterSafeDirectory(
    SAFE_DIRECTORY,
    'Semua',
    'Semua',
    'visum'
  );
  assert.ok(visumSearch.length >= 3);
  assert.ok(visumSearch.every((r) => r.category === 'Medis & Visum'));

  const papuaHubs = filterSafeDirectory(
    SAFE_DIRECTORY,
    'Jayapura & Papua',
    'Semua',
    ''
  );
  assert.equal(papuaHubs.length, 1);
  assert.equal(papuaHubs[0].id, 'res-shelter-papua');
});

test('buildChronologyReport formats structured local report with safe defaults', () => {
  const report = buildChronologyReport({
    alias: '',
    tanggalWaktu: '12 Mei 2026, 21:00 WIB',
    lokasi: 'Jakarta Selatan',
    pihakTerkait: 'Saksi A',
    kronologi: 'Terjadi intimidasi di depan kos.',
    bukti: ['Tangkapan layar chat / ancaman / unggahan', 'Saksi yang melihat atau mendengar'],
  });

  assert.match(report, /Anonim \/ Nama Samaran/);
  assert.match(report, /12 Mei 2026, 21:00 WIB/);
  assert.match(report, /Jakarta Selatan/);
  assert.match(report, /1\. Tangkapan layar chat/);
  assert.match(report, /2\. Saksi yang melihat/);
  assert.match(report, /112/);
});

test('buildChatHandoffSummary summarizes recent user questions cleanly', () => {
  const empty = buildChatHandoffSummary([
    { id: 'a1', role: 'assistant', text: 'Halo' },
  ]);
  assert.equal(empty, '');

  const summary = buildChatHandoffSummary([
    { id: 'u1', role: 'user', text: 'Apa hak saya jika diperiksa aparat?' },
    { id: 'a1', role: 'assistant', text: 'Setiap warga negara setara...' },
    { id: 'u2', role: 'user', text: 'Bagaimana cara menghubungi LBH?' },
  ]);
  assert.match(summary, /Ringkasan pertanyaan dari Konsultasi Daring:/);
  assert.match(summary, /1\. Apa hak saya jika diperiksa aparat\?/);
  assert.match(summary, /2\. Bagaimana cara menghubungi LBH\?/);
});
