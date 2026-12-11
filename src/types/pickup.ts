export type QueueStatus = 'dipanggil';

export type ActiveTab = 'gerbang' | 'antrean' | 'admin' | 'riwayat';

export type EducationLevel =
  | 'Preschool'
  | 'Elementary School'
  | 'Junior High School';

export const EDUCATION_LEVELS: EducationLevel[] = [
  'Preschool',
  'Elementary School',
  'Junior High School',
];

export interface Kendaraan {
  id: string;
  platNomor: string;
  jenisWarna: string;
  label?: string; // misalnya "Mobil Ayah" atau "Mobil Ibu"
}

export interface Siswa {
  id: string;
  nama: string;
  jenjang?: EducationLevel | '';
  kelas: string;
  namaWali: string;
  whatsappDarurat: string;
  daftarKendaraan: Kendaraan[];
}

export interface AntreanItem {
  id: string;
  siswaId: string;
  namaSiswa: string;
  jenjang?: EducationLevel | '';
  kelas: string;
  platNomor: string;
  jenisWarnaMobil: string;
  namaWali: string;
  whatsappDarurat: string;
  status: QueueStatus;
  waktuTibaGerbang: string; // ISO string
  waktuDipanggil: string; // ISO string
  waktuMenujuGerbang?: string; // ISO string
  waktuSelesai?: string; // ISO string
  jumlahPanggilan: number;
}

export interface RiwayatItem {
  id: string;
  siswaId: string;
  namaSiswa: string;
  jenjang?: EducationLevel | '';
  kelas: string;
  platNomor: string;
  jenisWarnaMobil: string;
  namaWali: string;
  whatsappDarurat: string;
  waktuTibaGerbang: string;
  waktuDipanggil: string;
  waktuSelesai: string;
}

export interface PlateMatchGroup {
  normalizedPlate: string;
  platNomor: string;
  jenisWarnaMobil: string;
  siswaList: Siswa[];
}

export interface WhatsAppGroupSettings {
  groupName: string;
  groupInviteLink: string;
  autoCopyOnCall: boolean;
  includeVehicleInfo: boolean;
}

export interface WhatsAppServerStatus {
  configured: boolean;
  hasGroupId: boolean;
  groupName: string | null;
}
