import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeReferenceId,
  sanitizeDonationPledgeInput,
  sanitizeHelpCaseInput,
  toPublicCaseStatus,
  type StoredHelpCase,
} from './caseStore.ts';

test('normalizeReferenceId accepts valid ADV codes and rejects malformed strings', () => {
  assert.equal(normalizeReferenceId('  adv-98a21  '), 'ADV-98A21');
  assert.equal(normalizeReferenceId('ADV-123456'), 'ADV-123456');
  assert.equal(normalizeReferenceId('../etc/passwd'), null);
  assert.equal(normalizeReferenceId('ADV-12'), null);
  assert.equal(normalizeReferenceId(12345), null);
});

test('sanitizeHelpCaseInput validates safe contact and allowlists topic', () => {
  const bad = sanitizeHelpCaseInput({ nama: 'Rara', kontak: 'ab', topik: 'Pendampingan hukum' });
  assert.equal(bad.valid, false);

  const ok = sanitizeHelpCaseInput({
    nama: '  Rara  ',
    kontak: 'rara@aman.id',
    topik: 'Topik Tidak Dikenal',
    cerita: 'Butuh info pendampingan.',
    darurat: true,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data?.topik, 'Pendampingan hukum');
  assert.equal(ok.data?.darurat, true);
});

test('toPublicCaseStatus strips private contact and testimony from public lookup response', () => {
  const stored: StoredHelpCase = {
    referenceId: 'ADV-54321',
    alias: 'Mawar',
    topik: 'Perlindungan & rujukan',
    kontak: '0812-RAHASIA-999',
    cerita: 'Cerita sangat pribadi tentang lokasi rumah aman.',
    darurat: true,
    status: 'diterima',
    createdAt: '2026-12-02T10:00:00.000Z',
  };
  const pub = toPublicCaseStatus(stored) as unknown as Record<string, unknown>;
  assert.equal(pub.referenceId, 'ADV-54321');
  assert.equal('kontak' in pub, false);
  assert.equal('cerita' in pub, false);
  assert.ok(String(pub.statusLabel).includes('Prioritas Darurat'));
});

test('sanitizeDonationPledgeInput validates amount bounds and falls back alias/program', () => {
  assert.equal(sanitizeDonationPledgeInput({ amount: 5000 }).valid, false);
  const ok = sanitizeDonationPledgeInput({
    donorAlias: '',
    amount: 100000,
    program: 'Program Lain',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data?.donorAlias, 'Sahabat Solidaritas');
  assert.equal(ok.data?.program, 'Dana Darurat & Rumah Aman');
});
