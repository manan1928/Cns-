import { RiwayatItem, Siswa } from '../types/pickup';

export const INITIAL_SISWA: Siswa[] = [
  {
    id: 'siswa-alya',
    nama: 'Alya Putri Rahma',
    jenjang: 'Elementary School',
    kelas: '4B',
    namaWali: 'Ibu Sari',
    whatsappDarurat: '081278901122',
    daftarKendaraan: [
      {
        id: 'veh-alya-1',
        platNomor: 'B 1428 KLA',
        jenisWarna: 'Mobil MPV',
        label: 'Mobil Utama',
      },
    ],
  },
  {
    id: 'siswa-rafi',
    nama: 'rafi pratama',
    jenjang: 'Junior High School',
    kelas: '8a',
    namaWali: 'Pak Hendra',
    whatsappDarurat: '081365432100',
    daftarKendaraan: [
      {
        id: 'veh-rafi-1',
        platNomor: 'be 4821 yz',
        jenisWarna: 'Motor',
        label: 'Kendaraan Utama',
      },
    ],
  },
  {
    id: 'siswa-kenzo',
    nama: 'Kenzo Mahendra',
    jenjang: 'Preschool',
    kelas: 'TK Besar',
    namaWali: 'Mama Dinda',
    whatsappDarurat: '085290123344',
    daftarKendaraan: [
      {
        id: 'veh-kenzo-1',
        platNomor: 'B 9021 UXY',
        jenisWarna: 'Mobil Sedan',
        label: 'Mobil Utama',
      },
    ],
  },
];

export function createInitialRiwayat(): RiwayatItem[] {
  const now = new Date();
  const baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 15, 0);
  const arrive1 = new Date(baseDate.getTime());
  const call1 = new Date(baseDate.getTime() + 18 * 1000);

  const arrive2 = new Date(baseDate.getTime() + 12 * 60 * 1000);
  const call2 = new Date(baseDate.getTime() + 12 * 60 * 1000 + 10 * 1000);

  return [
    {
      id: 'hist-seed-1',
      siswaId: 'siswa-kenzo',
      namaSiswa: 'Kenzo Mahendra',
      jenjang: 'Preschool',
      kelas: 'TK Besar',
      platNomor: 'B 9021 UXY',
      jenisWarnaMobil: 'Mobil Sedan',
      namaWali: 'Mama Dinda',
      whatsappDarurat: '085290123344',
      waktuTibaGerbang: arrive1.toISOString(),
      waktuDipanggil: call1.toISOString(),
      waktuSelesai: call1.toISOString(),
    },
    {
      id: 'hist-seed-2',
      siswaId: 'siswa-alya',
      namaSiswa: 'Alya Putri Rahma',
      jenjang: 'Elementary School',
      kelas: '4B',
      platNomor: 'B 1428 KLA',
      jenisWarnaMobil: 'Mobil MPV',
      namaWali: 'Ibu Sari',
      whatsappDarurat: '081278901122',
      waktuTibaGerbang: arrive2.toISOString(),
      waktuDipanggil: call2.toISOString(),
      waktuSelesai: call2.toISOString(),
    },
  ];
}
