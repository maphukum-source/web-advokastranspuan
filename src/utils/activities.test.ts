import test from 'node:test';
import assert from 'node:assert/strict';
import { COMMUNITY_ACTIVITIES } from '../data/activitiesContent';
import {
  buildActivityFormSummary,
  createRegistrationRecord,
  filterActivities,
  getRemainingSeats,
  validateActivityRegistration,
} from './activities';

test('catalog contains rich activities across hukum, psikologi, art-therapy, keamanan, and komunitas', () => {
  assert.ok(COMMUNITY_ACTIVITIES.length >= 12);
  const categories = new Set(COMMUNITY_ACTIVITIES.map((a) => a.category));
  assert.deepEqual(
    categories,
    new Set(['hukum', 'psikologi', 'art-therapy', 'keamanan', 'komunitas'])
  );
});

test('filterActivities filters accurately by category, format, query, and registered set', () => {
  const artTherapy = filterActivities(COMMUNITY_ACTIVITIES, {
    category: 'art-therapy',
    format: 'semua',
    query: '',
  });
  assert.equal(artTherapy.length, 3);
  assert.ok(artTherapy.every((item) => item.category === 'art-therapy'));

  const daringLegal = filterActivities(COMMUNITY_ACTIVITIES, {
    category: 'hukum',
    format: 'Daring',
    query: '',
  });
  assert.equal(daringLegal.length, 1);
  assert.equal(daringLegal[0].id, 'klinik-kerja-hunian');

  const queryMatch = filterActivities(COMMUNITY_ACTIVITIES, {
    category: 'semua',
    format: 'semua',
    query: 'cat air',
  });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'art-therapy-cat-air');

  const onlyReg = filterActivities(COMMUNITY_ACTIVITIES, {
    category: 'semua',
    format: 'semua',
    query: '',
    onlyRegistered: true,
    registeredIds: new Set(['paralegal-bap', 'art-therapy-cat-air']),
  });
  assert.equal(onlyReg.length, 2);
});

test('getRemainingSeats decrements by 1 when user is registered and never drops below 0', () => {
  const sample = COMMUNITY_ACTIVITIES[0];
  const before = getRemainingSeats(sample, false);
  const after = getRemainingSeats(sample, true);
  assert.equal(after, before - 1);

  const fullActivity = { ...sample, capacity: 10, registeredCount: 10 };
  assert.equal(getRemainingSeats(fullActivity, true), 0);
});

test('validateActivityRegistration requires a valid safe contact and rejects empty/short values', () => {
  assert.equal(
    validateActivityRegistration({ alias: 'Sari', contact: '', note: '' }).valid,
    false
  );
  assert.equal(
    validateActivityRegistration({ alias: '', contact: '123', note: '' }).valid,
    false
  );
  assert.equal(
    validateActivityRegistration({
      alias: '',
      contact: 'mawar@email.id',
      note: 'Butuh juru bahasa',
    }).valid,
    true
  );
});

test('createRegistrationRecord and buildActivityFormSummary preserve alias fallback and details', () => {
  const sample = COMMUNITY_ACTIVITIES.find((a) => a.id === 'art-therapy-cat-air')!;
  const fixedDate = new Date('2026-12-01T14:30:00Z');
  const record = createRegistrationRecord(
    sample,
    { alias: '', contact: '0812-3456-7890', note: 'Datang bersama teman' },
    fixedDate
  );

  assert.equal(record.alias, 'Peserta Anonim');
  assert.ok(record.referenceCode.startsWith('REG-ART-01-'));
  const summary = buildActivityFormSummary(sample, record);
  assert.ok(summary.includes(sample.title));
  assert.ok(summary.includes('0812-3456-7890'));
  assert.ok(summary.includes('Datang bersama teman'));
});
