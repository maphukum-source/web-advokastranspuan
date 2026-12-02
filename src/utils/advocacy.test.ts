import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HELP_TOPICS,
  buildSubmissionSummary,
  matchHelpTopic,
  shouldTriggerQuickExit,
  validateHelpRequest,
} from './advocacy';

test('matchHelpTopic resolves exact, case-insensitive, and fallback topics', () => {
  assert.equal(matchHelpTopic('Konsultasi daring'), 'Konsultasi daring');
  assert.equal(matchHelpTopic('konseling psikososial'), 'Konseling psikososial');
  assert.equal(
    matchHelpTopic('Ikut penyuluhan / kelompok dukungan'),
    'Ikut penyuluhan / kelompok dukungan'
  );
  assert.equal(matchHelpTopic('tidak dikenal'), HELP_TOPICS[0]);
  assert.equal(matchHelpTopic(undefined), HELP_TOPICS[0]);
});

test('validateHelpRequest requires a safe contact channel but allows anonymous name', () => {
  const emptyContact = validateHelpRequest({
    nama: '',
    topik: 'Pendampingan hukum',
    kontak: '   ',
    cerita: '',
    darurat: false,
  });
  assert.equal(emptyContact.valid, false);
  assert.ok(emptyContact.error?.includes('cara aman'));

  const tooShort = validateHelpRequest({
    nama: 'Rara',
    topik: 'Konsultasi daring',
    kontak: 'ab',
    cerita: 'Butuh konsultasi',
    darurat: false,
  });
  assert.equal(tooShort.valid, false);

  const validAnon = validateHelpRequest({
    nama: '',
    topik: 'Perlindungan & rujukan',
    kontak: 'signal: @rara_aman',
    cerita: '',
    darurat: true,
  });
  assert.equal(validAnon.valid, true);
});

test('buildSubmissionSummary produces urgent 112 notice when darurat is checked', () => {
  const urgentReceipt = buildSubmissionSummary(
    {
      nama: '',
      topik: 'Perlindungan & rujukan',
      kontak: 'rara@aman.id',
      cerita: 'Ada ancaman di sekitar tempat tinggal.',
      darurat: true,
    },
    170000012345
  );
  assert.equal(urgentReceipt.referenceId, 'ADV-12345');
  assert.equal(urgentReceipt.alias, 'Sahabat Anonim');
  assert.ok(urgentReceipt.emergencyBanner?.includes('112'));

  const standardReceipt = buildSubmissionSummary(
    {
      nama: 'Lina',
      topik: 'Konseling psikososial',
      kontak: '0812-0000-1111',
      cerita: 'Ingin menjadwalkan sesi konseling.',
      darurat: false,
    },
    170000099999
  );
  assert.equal(standardReceipt.alias, 'Lina');
  assert.equal(standardReceipt.emergencyBanner, undefined);
});

test('shouldTriggerQuickExit only triggers on double Escape within window', () => {
  assert.equal(shouldTriggerQuickExit(0, 500), false);
  assert.equal(shouldTriggerQuickExit(1000, 1400), true);
  assert.equal(shouldTriggerQuickExit(1000, 1799), true);
  assert.equal(shouldTriggerQuickExit(1000, 1800), false);
  assert.equal(shouldTriggerQuickExit(2000, 1900), false);
});
