import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Edit3,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  EDUCATION_LEVELS,
  EducationLevel,
  Kendaraan,
  Siswa,
} from '../types/pickup';
import {
  formatWhatsAppUrl,
  getLevelBadgeClasses,
  getStudentDisplayTitle,
  normalizePlate,
} from '../utils/plateUtils';
import { ConfirmModal } from './ConfirmModal';

interface AdminDataTabProps {
  lang: Language;
  siswaList: Siswa[];
  onAddSiswa: (siswa: Omit<Siswa, 'id'>) => void;
  onUpdateSiswa: (siswa: Siswa) => void;
  onDeleteSiswa: (id: string) => void;
  onResetDummyData: () => void;
}

interface ExtraVehicleRow {
  id: string;
  platNomor: string;
  jenisWarna: string;
  label: string;
}

export const AdminDataTab: React.FC<AdminDataTabProps> = ({
  lang,
  siswaList,
  onAddSiswa,
  onUpdateSiswa,
  onDeleteSiswa,
  onResetDummyData,
}) => {
  const t = TRANSLATIONS[lang];
  const formRef = useRef<HTMLFormElement>(null);

  // Filter & Search state
  const [levelFilter, setLevelFilter] = useState<'ALL' | EducationLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form state — every field optional & mixed-case preserved verbatim
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState<EducationLevel | ''>('');
  const [kelas, setKelas] = useState('');
  const [jenisKendaraan, setJenisKendaraan] = useState('');
  const [nomorPolisi, setNomorPolisi] = useState('');
  const [namaPengantar, setNamaPengantar] = useState('');
  const [whatsappDarurat, setWhatsappDarurat] = useState('');
  const [primaryVehicleId, setPrimaryVehicleId] = useState<string | null>(null);
  const [extraVehicles, setExtraVehicles] = useState<ExtraVehicleRow[]>([]);
  const [showExtraOptions, setShowExtraOptions] = useState(false);
  const [formError, setFormError] = useState('');

  // Confirmation modals
  const [deleteTarget, setDeleteTarget] = useState<Siswa | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Summary counts by education level
  const levelCounts = useMemo(() => {
    const counts: Record<EducationLevel, number> = {
      Preschool: 0,
      'Elementary School': 0,
      'Junior High School': 0,
    };
    for (const s of siswaList) {
      if (s.jenjang && s.jenjang in counts) {
        counts[s.jenjang] += 1;
      }
    }
    return counts;
  }, [siswaList]);

  // Map normalized plate -> list of student display names sharing that plate
  const plateSharingMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of siswaList) {
      const displayName = getStudentDisplayTitle(s, t.common.unnamedRecord);
      for (const v of s.daftarKendaraan) {
        const norm = normalizePlate(v.platNomor);
        if (!norm) continue;
        const list = map.get(norm) || [];
        if (!list.includes(displayName)) {
          list.push(displayName);
        }
        map.set(norm, list);
      }
    }
    return map;
  }, [siswaList, t.common.unnamedRecord]);

  const filteredSiswa = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    const normQ = normalizePlate(searchQuery);

    return siswaList.filter((s) => {
      if (levelFilter !== 'ALL' && s.jenjang !== levelFilter) {
        return false;
      }

      if (!q && !normQ) return true;

      const textMatch =
        s.nama.toUpperCase().includes(q) ||
        (s.jenjang && s.jenjang.toUpperCase().includes(q)) ||
        s.kelas.toUpperCase().includes(q) ||
        s.namaWali.toUpperCase().includes(q) ||
        s.whatsappDarurat.includes(q);

      const vehicleMatch = s.daftarKendaraan.some(
        (v) =>
          (normQ && normalizePlate(v.platNomor).includes(normQ)) ||
          v.platNomor.toUpperCase().includes(q) ||
          v.jenisWarna.toUpperCase().includes(q)
      );

      return textMatch || vehicleMatch;
    });
  }, [siswaList, levelFilter, searchQuery]);

  const resetForm = () => {
    setEditingId(null);
    setNama('');
    setJenjang('');
    setKelas('');
    setJenisKendaraan('');
    setNomorPolisi('');
    setNamaPengantar('');
    setWhatsappDarurat('');
    setPrimaryVehicleId(null);
    setExtraVehicles([]);
    setShowExtraOptions(false);
    setFormError('');
  };

  const handleStartEdit = (siswa: Siswa) => {
    setEditingId(siswa.id);
    setNama(siswa.nama);
    setJenjang(siswa.jenjang || '');
    setKelas(siswa.kelas);
    setNamaPengantar(siswa.namaWali);
    setWhatsappDarurat(siswa.whatsappDarurat);

    const primary = siswa.daftarKendaraan[0];
    setPrimaryVehicleId(primary ? primary.id : null);
    setJenisKendaraan(primary ? primary.jenisWarna : '');
    setNomorPolisi(primary ? primary.platNomor : '');

    const rest = siswa.daftarKendaraan.slice(1).map((v) => ({
      id: v.id,
      platNomor: v.platNomor,
      jenisWarna: v.jenisWarna,
      label: v.label || '',
    }));
    setExtraVehicles(rest);
    setShowExtraOptions(Boolean(siswa.whatsappDarurat || rest.length > 0));
    setFormError('');

    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const addExtraVehicleRow = () => {
    setExtraVehicles((prev) => [
      ...prev,
      {
        id: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        platNomor: '',
        jenisWarna: '',
        label: '',
      },
    ]);
  };

  const removeExtraVehicleRow = (id: string) => {
    setExtraVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  const updateExtraVehicleRow = (
    id: string,
    field: keyof ExtraVehicleRow,
    value: string
  ) => {
    setExtraVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanKelas = kelas.trim();
    const cleanWali = namaPengantar.trim();
    const cleanWa = whatsappDarurat.trim();
    const cleanJenis = jenisKendaraan.trim();
    const cleanPlat = nomorPolisi.trim();

    const cleanedVehicles: Kendaraan[] = [];

    if (cleanJenis || cleanPlat) {
      cleanedVehicles.push({
        id: primaryVehicleId || `veh-${Date.now()}`,
        platNomor: cleanPlat,
        jenisWarna: cleanJenis,
      });
    }

    for (const v of extraVehicles) {
      const p = v.platNomor.trim();
      const j = v.jenisWarna.trim();
      const l = v.label.trim();
      if (!p && !j && !l) continue;
      cleanedVehicles.push({
        id: v.id,
        platNomor: p,
        jenisWarna: j,
        label: l || undefined,
      });
    }

    const hasAnyData = Boolean(
      cleanNama ||
        jenjang ||
        cleanKelas ||
        cleanWali ||
        cleanWa ||
        cleanedVehicles.length > 0
    );

    if (!hasAnyData) {
      setFormError(t.admin.errAtLeastOneField);
      return;
    }

    if (editingId) {
      onUpdateSiswa({
        id: editingId,
        nama: cleanNama,
        jenjang,
        kelas: cleanKelas,
        namaWali: cleanWali,
        whatsappDarurat: cleanWa,
        daftarKendaraan: cleanedVehicles,
      });
    } else {
      onAddSiswa({
        nama: cleanNama,
        jenjang,
        kelas: cleanKelas,
        namaWali: cleanWali,
        whatsappDarurat: cleanWa,
        daftarKendaraan: cleanedVehicles,
      });
    }

    resetForm();
  };

  return (
    <div className="space-y-5">
      {/* Kartu Utama: Total Ringkasan + Formulir Input Langsung (sesuai referensi) */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:p-6">
        {/* Ringkasan Total & 3 Jenjang Pendidikan */}
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-600">
              {t.admin.totalSummaryLabel}
            </p>
            <p className="mt-0.5 font-mono text-3xl font-extrabold text-[#0B1F3A] tabular-nums">
              {siswaList.length}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 tabular-nums">
              Preschool: {levelCounts.Preschool}
            </span>
            <span className="inline-flex items-center rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800 tabular-nums">
              Elementary School: {levelCounts['Elementary School']}
            </span>
            <span className="inline-flex items-center rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 tabular-nums">
              Junior High School: {levelCounts['Junior High School']}
            </span>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="ml-0 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap sm:ml-1"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {t.admin.resetInitialData}
            </button>
          </div>
        </div>

        {/* Formulir Interaktif 6 Kolom Opsional */}
        <form ref={formRef} onSubmit={handleSubmit} className="mt-5 space-y-4">
          {editingId && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-300 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-950">
              <span>
                {t.admin.editingBanner(
                  nama || nomorPolisi || kelas || t.common.unnamedRecord
                )}
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-blue-800 underline hover:text-blue-950"
              >
                {t.common.cancel}
              </button>
            </div>
          )}

          {formError && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 1. Nama siswa (opsional) */}
            <div>
              <label
                htmlFor="input-nama"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelStudentName}
              </label>
              <input
                id="input-nama"
                type="text"
                value={nama}
                onChange={(e) => {
                  setNama(e.target.value);
                  setFormError('');
                }}
                placeholder={t.admin.placeholderStudentName}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
            </div>

            {/* 2. Jenjang pendidikan (opsional) */}
            <div>
              <label
                htmlFor="input-jenjang"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelLevel}
              </label>
              <select
                id="input-jenjang"
                value={jenjang}
                onChange={(e) => {
                  setJenjang(e.target.value as EducationLevel | '');
                  setFormError('');
                }}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              >
                <option value="">{t.admin.selectLevelPlaceholder}</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Kelas (opsional) */}
            <div>
              <label
                htmlFor="input-kelas"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelClass}
              </label>
              <input
                id="input-kelas"
                type="text"
                value={kelas}
                onChange={(e) => {
                  setKelas(e.target.value);
                  setFormError('');
                }}
                placeholder={t.admin.placeholderClass}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
            </div>

            {/* 4. Jenis kendaraan (opsional) */}
            <div>
              <label
                htmlFor="input-kendaraan"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelVehicleType}
              </label>
              <input
                id="input-kendaraan"
                type="text"
                value={jenisKendaraan}
                onChange={(e) => {
                  setJenisKendaraan(e.target.value);
                  setFormError('');
                }}
                placeholder={t.admin.placeholderVehicleType}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
            </div>

            {/* 5. Nomor polisi (opsional) — Bebas huruf besar/kecil */}
            <div>
              <label
                htmlFor="input-plat"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelPlate}
              </label>
              <input
                id="input-plat"
                type="text"
                value={nomorPolisi}
                onChange={(e) => {
                  setNomorPolisi(e.target.value);
                  setFormError('');
                }}
                placeholder={t.admin.placeholderPlate}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-base font-bold text-[#0B1F3A] placeholder:font-sans placeholder:font-medium placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
            </div>

            {/* 6. Nama pengantar (opsional) */}
            <div>
              <label
                htmlFor="input-pengantar"
                className="mb-1.5 block text-sm font-bold text-slate-800"
              >
                {t.admin.labelPickupName}
              </label>
              <input
                id="input-pengantar"
                type="text"
                value={namaPengantar}
                onChange={(e) => {
                  setNamaPengantar(e.target.value);
                  setFormError('');
                }}
                placeholder={t.admin.placeholderPickupName}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Opsi Tambahan Opsional (WA Darurat & Kendaraan Kedua/Ketiga) */}
          <div>
            <button
              type="button"
              onClick={() => setShowExtraOptions((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-800 hover:text-blue-950"
            >
              {showExtraOptions ? (
                <>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  {t.admin.extraOptionsHide}
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  {t.admin.extraOptionsShow}
                </>
              )}
            </button>

            {showExtraOptions && (
              <div className="mt-3 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <label
                    htmlFor="input-wa"
                    className="mb-1.5 block text-sm font-bold text-slate-800"
                  >
                    {t.admin.labelEmergencyWa}
                  </label>
                  <input
                    id="input-wa"
                    type="tel"
                    value={whatsappDarurat}
                    onChange={(e) => {
                      setWhatsappDarurat(e.target.value);
                      setFormError('');
                    }}
                    placeholder={t.admin.placeholderEmergencyWa}
                    className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-base font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none sm:max-w-sm"
                  />
                </div>

                <div className="border-t border-slate-200 pt-3">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-800">
                      {t.admin.extraVehiclesTitle}
                    </span>
                    <button
                      type="button"
                      onClick={addExtraVehicleRow}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0B1F3A] bg-white px-3 py-1.5 text-xs font-bold text-[#0B1F3A] hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.admin.addExtraVehicleBtn}
                    </button>
                  </div>

                  {extraVehicles.length > 0 && (
                    <div className="space-y-2.5">
                      {extraVehicles.map((veh, idx) => (
                        <div
                          key={veh.id}
                          className="rounded-xl border border-slate-300 bg-white p-3"
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-600">
                              {t.admin.extraVehicleNumber(idx + 2)}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeExtraVehicleRow(veh.id)}
                              className="text-xs font-bold text-red-700 hover:underline"
                            >
                              {t.admin.removeVehicleBtn}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                            <input
                              type="text"
                              value={veh.jenisWarna}
                              onChange={(e) =>
                                updateExtraVehicleRow(veh.id, 'jenisWarna', e.target.value)
                              }
                              placeholder={t.admin.placeholderVehicleType}
                              className="min-h-[42px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={veh.platNomor}
                              onChange={(e) =>
                                updateExtraVehicleRow(veh.id, 'platNomor', e.target.value)
                              }
                              placeholder={t.admin.placeholderPlate}
                              className="min-h-[42px] rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm font-bold text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={veh.label}
                              onChange={(e) =>
                                updateExtraVehicleRow(veh.id, 'label', e.target.value)
                              }
                              placeholder={t.admin.placeholderOptionalNote}
                              className="min-h-[42px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Formulir: Keterangan + Tombol Bersihkan & Tambah data */}
          <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-slate-600">
              {t.admin.formHelperText}
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                {editingId ? t.common.cancel : t.admin.clearFormBtn}
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#0B1F3A] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#13325C] whitespace-nowrap"
              >
                {editingId ? t.admin.saveChangesBtn : t.admin.addDataBtn}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Kartu Filter, Pencarian & Tabel Data */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:p-6">
        {/* Bar Filter Jenjang & Cari Data */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="filter-jenjang"
              className="mb-1.5 block text-sm font-bold text-slate-800"
            >
              {t.admin.filterLevelLabel}
            </label>
            <select
              id="filter-jenjang"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value as 'ALL' | EducationLevel)
              }
              className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base font-medium text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
            >
              <option value="ALL">{t.admin.allLevelsOption}</option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-admin-data"
              className="mb-1.5 block text-sm font-bold text-slate-800"
            >
              {t.admin.searchDataLabel}
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-5 w-5 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="search-admin-data"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.searchPlaceholder}
                className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-11 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t.admin.clearFilterAria}
                  className="absolute right-1.5 flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Konten Daftar: Tabel Desktop + Kartu Mobile */}
        {filteredSiswa.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-bold text-slate-900">
              {t.admin.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-slate-600">{t.admin.emptyDesc}</p>
          </div>
        ) : (
          <>
            {/* Tabel Desktop (No | Nama siswa | Jenjang | Kelas | Kendaraan | Nomor polisi | Pengantar | Aksi) */}
            <div className="mt-5 hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                    <th className="px-4 py-3">{t.admin.colNo}</th>
                    <th className="px-4 py-3">{t.admin.colStudentName}</th>
                    <th className="px-4 py-3">{t.admin.colLevel}</th>
                    <th className="px-4 py-3">{t.admin.colClass}</th>
                    <th className="px-4 py-3">{t.admin.colVehicle}</th>
                    <th className="px-4 py-3">{t.admin.colPlate}</th>
                    <th className="px-4 py-3">{t.admin.colPickup}</th>
                    <th className="px-4 py-3 text-right">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredSiswa.map((siswa, index) => {
                    const displayTitle = getStudentDisplayTitle(
                      siswa,
                      t.common.unnamedRecord
                    );
                    const sharedList = new Set<string>();
                    for (const v of siswa.daftarKendaraan) {
                      const norm = normalizePlate(v.platNomor);
                      if (!norm) continue;
                      for (const name of plateSharingMap.get(norm) || []) {
                        if (name !== displayTitle) sharedList.add(name);
                      }
                    }

                    return (
                      <tr
                        key={siswa.id}
                        className={`transition-colors hover:bg-slate-50/80 ${
                          editingId === siswa.id ? 'bg-blue-50/60' : ''
                        }`}
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-500 tabular-nums">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <p className="font-display font-bold text-slate-900">
                            {siswa.nama || (
                              <span className="font-normal text-slate-400">—</span>
                            )}
                          </p>
                          {sharedList.size > 0 && (
                            <p className="mt-0.5 text-xs font-medium text-blue-800">
                              {t.admin.siblingsWith(Array.from(sharedList).join(', '))}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                          {siswa.jenjang ? (
                            <span
                              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold ${getLevelBadgeClasses(
                                siswa.jenjang
                              )}`}
                            >
                              {siswa.jenjang}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-middle font-semibold text-slate-800">
                          {siswa.kelas || (
                            <span className="font-normal text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-middle text-slate-800">
                          {siswa.daftarKendaraan.some((v) => v.jenisWarna) ? (
                            <div className="space-y-1">
                              {siswa.daftarKendaraan.map((v) => (
                                <p key={v.id} className="font-medium">
                                  {v.jenisWarna || '—'}
                                  {v.label ? (
                                    <span className="ml-1 text-xs text-slate-500">
                                      ({v.label})
                                    </span>
                                  ) : null}
                                </p>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          {siswa.daftarKendaraan.some((v) => v.platNomor) ? (
                            <div className="space-y-1">
                              {siswa.daftarKendaraan.map((v) =>
                                v.platNomor ? (
                                  <p
                                    key={v.id}
                                    className="font-mono font-bold text-[#0B1F3A] whitespace-nowrap"
                                  >
                                    {v.platNomor}
                                  </p>
                                ) : null
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <div className="space-y-0.5">
                            <p className="font-medium text-slate-900">
                              {siswa.namaWali || (
                                <span className="text-slate-400">—</span>
                              )}
                            </p>
                            {siswa.whatsappDarurat && (
                              <a
                                href={formatWhatsAppUrl(
                                  siswa.whatsappDarurat,
                                  displayTitle,
                                  lang
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-800 underline"
                              >
                                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                                {siswa.whatsappDarurat}
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-middle text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(siswa)}
                              aria-label={t.admin.editStudentAria(displayTitle)}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              {t.common.edit}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(siswa)}
                              aria-label={t.admin.deleteStudentAria(displayTitle)}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {t.common.delete}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tampilan Kartu Mobile */}
            <div className="mt-4 space-y-3 md:hidden">
              {filteredSiswa.map((siswa, index) => {
                const displayTitle = getStudentDisplayTitle(
                  siswa,
                  t.common.unnamedRecord
                );
                return (
                  <article
                    key={siswa.id}
                    className={`rounded-xl border p-4 ${
                      editingId === siswa.id
                        ? 'border-blue-400 bg-blue-50/50'
                        : 'border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-500">
                            #{index + 1}
                          </span>
                          {siswa.jenjang && (
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${getLevelBadgeClasses(
                                siswa.jenjang
                              )}`}
                            >
                              {siswa.jenjang}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-extrabold text-[#0B1F3A]">
                          {siswa.nama || '—'}
                        </h3>
                      </div>
                      {siswa.kelas && (
                        <span className="text-sm font-bold text-blue-800">
                          {t.common.gradeLabel} {siswa.kelas}
                        </span>
                      )}
                    </div>

                    {siswa.daftarKendaraan.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 border-t border-slate-200 pt-2.5 text-sm">
                        {siswa.daftarKendaraan.map((v) => (
                          <div
                            key={v.id}
                            className="flex flex-wrap items-center gap-2"
                          >
                            {v.platNomor && (
                              <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-xs font-bold text-white">
                                {v.platNomor}
                              </span>
                            )}
                            {v.jenisWarna && (
                              <span className="font-semibold text-slate-800">
                                {v.jenisWarna}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {(siswa.namaWali || siswa.whatsappDarurat) && (
                      <div className="mt-2.5 space-y-1 border-t border-slate-200 pt-2.5 text-xs text-slate-700">
                        {siswa.namaWali && (
                          <p>
                            {t.common.guardian}:{' '}
                            <span className="font-bold text-slate-900">
                              {siswa.namaWali}
                            </span>
                          </p>
                        )}
                        {siswa.whatsappDarurat && (
                          <p>
                            {t.admin.emergencyWaShort}{' '}
                            <a
                              href={formatWhatsAppUrl(
                                siswa.whatsappDarurat,
                                displayTitle,
                                lang
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono font-bold text-emerald-800 underline"
                            >
                              {siswa.whatsappDarurat}
                            </a>
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(siswa)}
                        className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(siswa)}
                        className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.common.delete}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Konfirmasi Hapus Siswa */}
      <ConfirmModal
        lang={lang}
        open={Boolean(deleteTarget)}
        title={t.admin.confirmDeleteTitle}
        description={
          deleteTarget
            ? t.admin.confirmDeleteDesc(
                getStudentDisplayTitle(deleteTarget, t.common.unnamedRecord),
                deleteTarget.kelas
              )
            : ''
        }
        confirmLabel={t.admin.confirmDeleteBtn}
        onConfirm={() => {
          if (deleteTarget) {
            if (editingId === deleteTarget.id) {
              resetForm();
            }
            onDeleteSiswa(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Konfirmasi Reset Data Awal */}
      <ConfirmModal
        lang={lang}
        open={confirmResetOpen}
        title={t.admin.confirmResetTitle}
        description={t.admin.confirmResetDesc}
        confirmLabel={t.admin.confirmResetBtn}
        variant="primary"
        onConfirm={() => {
          onResetDummyData();
          resetForm();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
