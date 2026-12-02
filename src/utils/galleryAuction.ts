export type GalleryCategory = 'lukisan' | 'abstrak-puisi';

export const AUCTION_BENEFICIARY = 'Yayasan Transpuan Yogyakarta';
export const AUCTION_STORAGE_KEY = 'atkt_auction_bids_v1';

export interface BidRecord {
  id: string;
  referenceCode: string;
  bidderName: string;
  amount: number;
  note: string;
  timestampLabel: string;
}

export interface ArtworkBidInput {
  bidderName: string;
  contact: string;
  amount: number;
  note?: string;
}

export interface BidValidationResult {
  ok: boolean;
  error?: string;
  minimumRequired: number;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = safe
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

export function getMinimumNextBid(
  currentBid: number,
  minIncrement: number
): number {
  return Math.max(0, Math.round(currentBid)) + Math.max(10000, Math.round(minIncrement));
}

export function validateBidInput(
  input: ArtworkBidInput,
  currentBid: number,
  minIncrement: number
): BidValidationResult {
  const minimumRequired = getMinimumNextBid(currentBid, minIncrement);

  if (!Number.isFinite(input.amount) || input.amount < minimumRequired) {
    return {
      ok: false,
      error: `Nominal penawaran minimal ${formatRupiah(minimumRequired)} (kelipatan ${formatRupiah(minIncrement)}).`,
      minimumRequired,
    };
  }

  if (input.amount > 500_000_000) {
    return {
      ok: false,
      error: 'Nominal terlalu besar. Silakan periksa kembali angka penawaran Anda.',
      minimumRequired,
    };
  }

  const trimmedContact = (input.contact || '').trim();
  if (trimmedContact.length < 5) {
    return {
      ok: false,
      error:
        'Masukkan nomor WhatsApp atau alamat email aktif agar panitia lelang dapat mengonfirmasi donasi Anda.',
      minimumRequired,
    };
  }

  return { ok: true, minimumRequired };
}

export function createBidRecord(
  lotCode: string,
  input: ArtworkBidInput,
  now: Date = new Date()
): BidRecord {
  const cleanLot = lotCode.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'LOT';
  const suffix = String(now.getTime() % 10000).padStart(4, '0');
  const bidderName = input.bidderName.trim() || 'Donatur Anonim';
  const note = (input.note || '').trim().slice(0, 180);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return {
    id: `${cleanLot}-${now.getTime()}`,
    referenceCode: `LTY-${cleanLot}-${suffix}`,
    bidderName,
    amount: Math.round(input.amount),
    note,
    timestampLabel: `Baru saja · ${hh}:${mm}`,
  };
}

export function getCurrentHighestBid(
  baseBid: number,
  bids: BidRecord[] = []
): number {
  if (!bids.length) return baseBid;
  return bids.reduce((max, item) => (item.amount > max ? item.amount : max), baseBid);
}

export function calculateTotalAuctionRaised(
  baseBids: Record<string, number>,
  extraBidsByArtwork: Record<string, BidRecord[]>
): number {
  return Object.entries(baseBids).reduce((sum, [artworkId, baseAmount]) => {
    const highest = getCurrentHighestBid(baseAmount, extraBidsByArtwork[artworkId]);
    return sum + highest;
  }, 0);
}

export function buildAuctionDonationSummary(
  lotCode: string,
  artworkTitle: string,
  artistName: string,
  record: BidRecord
): string {
  const lines = [
    `[Konfirmasi Penawaran Lelang Amal — ${AUCTION_BENEFICIARY}]`,
    `Kode Referensi: ${record.referenceCode}`,
    `Karya: ${lotCode} — "${artworkTitle}" (${artistName})`,
    `Nama Penawar: ${record.bidderName}`,
    `Nominal Penawaran: ${formatRupiah(record.amount)}`,
    `Tujuan Donasi: 100% disalurkan ke ${AUCTION_BENEFICIARY}`,
  ];
  if (record.note) {
    lines.push(`Pesan Dukungan: "${record.note}"`);
  }
  return lines.join('\n');
}
