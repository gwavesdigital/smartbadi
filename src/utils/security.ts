import { ActivityRecord, SchoolProfile } from '../types';

export const AP_DISTRICTS = [
  'Alluri Sitharama Raju',
  'Anakapalli',
  'Ananthapuramu',
  'Annamayya',
  'Bapatla',
  'Chittoor',
  'Dr. B.R. Ambedkar Konaseema',
  'East Godavari',
  'Eluru',
  'Guntur',
  'Kakinada',
  'Krishna',
  'Kurnool',
  'Nandyal',
  'NTR',
  'Palnadu',
  'Parvathipuram Manyam',
  'Prakasam',
  'Sri Potti Sriramulu Nellore',
  'Sri Sathya Sai',
  'Srikakulam',
  'Tirupati',
  'Visakhapatnam',
  'Vizianagaram',
  'West Godavari',
  'YSR Kadapa',
];

export const WEEKLY_MENUS: Record<number, string[]> = {
  0: ['Rice', 'Green Leafy Dal', 'Boiled/Fried Egg', 'Chikki (Peanut Bar)'],
  1: ['Rice', 'Green Leafy Dal', 'Boiled/Fried Egg', 'Chikki (Peanut Bar)'],
  2: ['Pulihora (Tamarind Rice)', 'Tomato Dal', 'Boiled Egg', 'Ragi Malt (Javu)'],
  3: ['Rice', 'Mixed Vegetable Curry', 'Fried Egg', 'Chikki (Peanut Bar)'],
  4: ['Vegetable Rice / Pulao', 'Potato Curry', 'Boiled Egg', 'Ragi Malt (Javu)'],
  5: ['Rice', 'Green Leafy Dal', 'Fried Egg', 'Chikki (Peanut Bar)'],
  6: ['Rice', 'Mixed Vegetable Curry', 'Pappu Charu (Rasam/Dal Soup)', 'Ragi Malt (Javu)'],
};

export function generateResetKey(): number {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const dateStr = dd + mm + yy;
  return 919720 - parseInt(dateStr, 10);
}

export function verifySchoolActivation(secretCode: string): boolean {
  const cleanCode = secretCode ? secretCode.trim() : '';
  const expectedKey = '@533340';
  const dynamicKey = String(generateResetKey());
  return cleanCode === expectedKey || cleanCode === dynamicKey || cleanCode.endsWith('@533340');
}

export function getSchoolProfile(): SchoolProfile | null {
  const password = localStorage.getItem('ap_app_password');
  const schoolName = localStorage.getItem('ap_school_name');
  if (!password && !schoolName) return null;

  return {
    district: localStorage.getItem('ap_district') || '',
    mandal: localStorage.getItem('ap_mandal') || '',
    village: localStorage.getItem('ap_village') || '',
    schoolName: schoolName || 'AP Model School',
    hmName: localStorage.getItem('ap_hm_name') || 'Head Master',
    password: password || '',
    isInstalled: localStorage.getItem('ap_is_installed') === 'true',
  };
}

export function saveSchoolProfile(profile: Partial<SchoolProfile>): void {
  if (profile.district !== undefined) localStorage.setItem('ap_district', profile.district);
  if (profile.mandal !== undefined) localStorage.setItem('ap_mandal', profile.mandal);
  if (profile.village !== undefined) localStorage.setItem('ap_village', profile.village);
  if (profile.schoolName !== undefined) localStorage.setItem('ap_school_name', profile.schoolName);
  if (profile.hmName !== undefined) localStorage.setItem('ap_hm_name', profile.hmName);
  if (profile.password !== undefined) localStorage.setItem('ap_app_password', profile.password);
  if (profile.isInstalled !== undefined) localStorage.setItem('ap_is_installed', String(profile.isInstalled));
}

export function getStoredRecords(): ActivityRecord[] {
  try {
    const raw = localStorage.getItem('ap_saved_records');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredRecords(records: ActivityRecord[]): void {
  localStorage.setItem('ap_saved_records', JSON.stringify(records));
}

export function appendStoredRecord(record: ActivityRecord): void {
  const records = getStoredRecords();
  records.unshift(record);
  saveStoredRecords(records);
}
