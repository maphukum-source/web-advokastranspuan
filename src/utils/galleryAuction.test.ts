import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUCTION_BENEFICIARY,
  buildAuctionDonationSummary,
  calculateTotalAuctionRaised,
  createBidRecord,
  formatRupiah,
  getCurrentHighestBid,
  getMinimumNextBid,
  validateBidInput,
} from './galleryAuction';

test('formatRupiah formats Indonesian currency cleanly with dot separators', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(50000), 'Rp 50.000');
  assert.equal(formatRupiah(1350000), 'Rp 1.350.000');
});

test('validateBidInput rejects bids below minimum increment and missing contact', () => {
  const lowBid = validateBidInput(
    { bidderName: 'Sinta', contact: '08123456789', amount: 1000000 },
    1000000,
    50000
  );
  assert.equal(lowBid.ok, false);
  assert.equal(lowBid.minimumRequired, 1050000);
  assert.match(lowBid.error || '', /Rp 1\.050\.000/);

  const missingContact = validateBidInput(
    { bidderName: 'Sinta', contact: '  ', amount: 1100000 },
    1000000,
    50000
  );
  assert.equal(missingContact.ok, false);
  assert.match(missingContact.error || '', /WhatsApp|email/i);

  const valid = validateBidInput(
    { bidderName: '', contact: 'donatur@contoh.id', amount: 1100000 },
    1000000,
    50000
  );
  assert.equal(valid.ok, true);
});

test('createBidRecord falls back to Donatur Anonim and formats reference code', () => {
  const fixedDate = new Date(2026, 11, 1, 14, 5, 0, 421);
  const record = createBidRecord(
    'LOT 01',
    {
      bidderName: '   ',
      contact: '08123456789',
      amount: 1400000,
      note: 'Semoga bermanfaat untuk teman-teman di Jogja',
    },
    fixedDate
  );

  assert.equal(record.bidderName, 'Donatur Anonim');
  assert.equal(record.amount, 1400000);
  assert.match(record.referenceCode, /^LTY-LOT01-\d{4}$/);
  assert.equal(record.timestampLabel, 'Baru saja · 14:05');
});

test('calculateTotalAuctionRaised sums highest bids across all lots', () => {
  const baseBids = { 'lot-01': 1350000, 'lot-05': 950000 };
  const extra = {
    'lot-01': [
      createBidRecord('LOT 01', {
        bidderName: 'Nadia',
        contact: '0812345',
        amount: 1500000,
      }),
    ],
  };

  assert.equal(getCurrentHighestBid(1350000, extra['lot-01']), 1500000);
  assert.equal(getMinimumNextBid(1500000, 50000), 1550000);
  assert.equal(calculateTotalAuctionRaised(baseBids, extra), 2450000);
});

test('buildAuctionDonationSummary includes Yayasan Transpuan Yogyakarta and bid details', () => {
  const record = createBidRecord('LOT 05', {
    bidderName: 'Raka',
    contact: 'raka@contoh.id',
    amount: 1050000,
    note: 'Terus berkarya!',
  });
  const text = buildAuctionDonationSummary(
    'Lot 05',
    'Senja yang Tidak Pernah Padam',
    'Nadia Kusuma',
    record
  );

  assert.ok(text.includes(AUCTION_BENEFICIARY));
  assert.ok(text.includes('Senja yang Tidak Pernah Padam'));
  assert.ok(text.includes('Rp 1.050.000'));
  assert.ok(text.includes('Terus berkarya!'));
});
