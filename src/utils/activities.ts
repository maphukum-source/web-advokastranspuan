export type ActivityCategory =
  | 'semua'
  | 'hukum'
  | 'psikologi'
  | 'art-therapy'
  | 'keamanan'
  | 'komunitas';

export type ActivityFormat = 'semua' | 'Daring' | 'Luring' | 'Hybrid';

export interface CommunityActivity {
  id: string;
  code: string;
  title: string;
  category: Exclude<ActivityCategory, 'semua'>;
  categoryLabel: string;
  format: Exclude<ActivityFormat, 'semua'>;
  schedule: string;
  duration: string;
  location: string;
  facilitator: string;
  capacity: number;
  registeredCount: number;
  summary: string;
  whatYouGet: string[];
  preparation: string;
  privacyNote: string;
}

export interface ActivityRegistrationInput {
  alias: string;
  contact: string;
  note: string;
}

export interface ActivityRegistrationRecord {
  activityId: string;
  referenceCode: string;
  alias: string;
  contact: string;
  note: string;
  registeredAtLabel: string;
}

export interface ActivityFilterParams {
  category: ActivityCategory;
  format: ActivityFormat;
  query: string;
  onlyRegistered?: boolean;
  registeredIds?: Set<string>;
}

export const ACTIVITIES_STORAGE_KEY = 'advokasi_activities_registrations_v1';

export function filterActivities(
  activities: CommunityActivity[],
  params: ActivityFilterParams
): CommunityActivity[] {
  const normalizedQuery = params.query.trim().toLowerCase();

  return activities.filter((item) => {
    if (params.onlyRegistered) {
      if (!params.registeredIds || !params.registeredIds.has(item.id)) {
        return false;
      }
    }
    if (params.category !== 'semua' && item.category !== params.category) {
      return false;
    }
    if (params.format !== 'semua' && item.format !== params.format) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        item.title,
        item.categoryLabel,
        item.summary,
        item.location,
        item.facilitator,
        item.schedule,
        ...item.whatYouGet,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function getRemainingSeats(
  activity: CommunityActivity,
  isUserRegistered: boolean
): number {
  const totalOccupied = activity.registeredCount + (isUserRegistered ? 1 : 0);
  return Math.max(0, activity.capacity - totalOccupied);
}

export function validateActivityRegistration(
  input: ActivityRegistrationInput
): { valid: boolean; error?: string } {
  const contact = input.contact.trim();
  if (!contact) {
    return {
      valid: false,
      error:
        'Mohon isi kontak aman (WhatsApp, Signal, atau email) agar tautan ruang/lokasi dapat dikirim secara privat.',
    };
  }
  if (contact.length < 5) {
    return {
      valid: false,
      error:
        'Kontak terlihat terlalu singkat. Tuliskan nomor WhatsApp/Signal atau alamat email yang aktif.',
    };
  }
  return { valid: true };
}

export function createRegistrationRecord(
  activity: CommunityActivity,
  input: ActivityRegistrationInput,
  now: Date = new Date()
): ActivityRegistrationRecord {
  const cleanAlias = input.alias.trim() || 'Peserta Anonim';
  const cleanContact = input.contact.trim();
  const cleanNote = input.note.trim();
  const suffix = String(now.getTime()).slice(-4);
  const referenceCode = `REG-${activity.code}-${suffix}`;
  const registeredAtLabel = now.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    activityId: activity.id,
    referenceCode,
    alias: cleanAlias,
    contact: cleanContact,
    note: cleanNote,
    registeredAtLabel,
  };
}

export function buildActivityFormSummary(
  activity: CommunityActivity,
  record: ActivityRegistrationRecord
): string {
  const lines = [
    `[Pendaftaran Kegiatan · ${record.referenceCode}]`,
    `Kegiatan: ${activity.title} (${activity.code})`,
    `Jadwal: ${activity.schedule}`,
    `Format / Lokasi: ${activity.format} · ${activity.location}`,
    `Nama Panggilan: ${record.alias}`,
    `Kontak Aman: ${record.contact}`,
  ];
  if (record.note) {
    lines.push(`Catatan Aksesibilitas / Pertanyaan: ${record.note}`);
  }
  return lines.join('\n');
}
