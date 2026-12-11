import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Phone,
  Search,
  Settings2,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import {
  AntreanItem,
  PlateMatchGroup,
  Siswa,
  WhatsAppGroupSettings,
  WhatsAppServerStatus,
} from '../types/pickup';
import {
  buildWhatsAppGroupMessage,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  formatShortTime,
  formatWhatsAppUrl,
  getLevelBadgeClasses,
  getStudentDisplayTitle,
  normalizePlate,
  sanitizeWhatsAppGroupUrl,
  searchByPlateOrStudent,
} from '../utils/plateUtils';

interface GateSearchTabProps {
  lang: Language;
  siswaList: Siswa[];
  antrean: AntreanItem[];
  isSpeaking: boolean;
  waSettings: WhatsAppGroupSettings;
  waServerStatus: WhatsAppServerStatus;
  onCallStudents: (
    group: PlateMatchGroup,
    selectedSiswaIds: string[],
    arrivalTimeIso: string
  ) => void;
  onRepeatCall: (item: AntreanItem) => void;
  onDismissItem: (id: string) => void;
  onClearQueue: () => void;
  onOpenWaitingBoard: () => void;
  onOpenWaSettings: () => void;
}

export const GateSearchTab: React.FC<GateSearchTabProps> = ({
  lang,
  siswaList,
  antrean,
  isSpeaking,
  waSettings,
  waServerStatus,
  onCallStudents,
  onRepeatCall,
  onDismissItem,
  onClearQueue,
  onOpenWaitingBoard,
  onOpenWaSettings,
}) => {
  const t = TRANSLATIONS[lang];
  const [query, setQuery] = useState('');
  const [selectedPlateNorm, setSelectedPlateNorm] = useState<string | null>(null);
  const [selectedSiswaIds, setSelectedSiswaIds] = useState<string[]>([]);
  const [arrivalTimestamp, setArrivalTimestamp] = useState<string>(() =>
    new Date().toISOString()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(
    () => searchByPlateOrStudent(query, siswaList),
    [query, siswaList]
  );

  // All unique plates for 1-tap quick access when search is empty
  const quickPlates = useMemo(() => {
    const map = new Map<
      string,
      { platNomor: string; jenisWarna: string; siswaNames: string[] }
    >();
    for (const siswa of siswaList) {
      const displayName = getStudentDisplayTitle(siswa, t.common.unnamedRecord);
      for (const veh of siswa.daftarKendaraan) {
        const norm = normalizePlate(veh.platNomor);
        if (!norm) continue;
        const existing = map.get(norm);
        if (existing) {
          if (!existing.siswaNames.includes(displayName)) {
            existing.siswaNames.push(displayName);
          }
        } else {
          map.set(norm, {
            platNomor: veh.platNomor,
            jenisWarna: veh.jenisWarna,
            siswaNames: [displayName],
          });
        }
      }
    }
    return Array.from(map.entries()).map(([norm, val]) => ({
      normalizedPlate: norm,
      ...val,
    }));
  }, [siswaList, t.common.unnamedRecord]);

  // Determine active matched group: explicitly chosen, exact plate match, or single search result
  const activeGroup = useMemo<PlateMatchGroup | null>(() => {
    if (matches.length === 0) return null;
    if (selectedPlateNorm) {
      const found = matches.find((m) => m.normalizedPlate === selectedPlateNorm);
      if (found) return found;
    }
    const normQuery = normalizePlate(query);
    const exact = matches.find((m) => m.normalizedPlate === normQuery);
    if (exact) return exact;
    if (matches.length === 1) return matches[0];
    return null;
  }, [matches, selectedPlateNorm, query]);

  // Sync selected siblings & arrival timestamp whenever activeGroup changes
  useEffect(() => {
    if (activeGroup) {
      setSelectedSiswaIds(activeGroup.siswaList.map((s) => s.id));
      setArrivalTimestamp(new Date().toISOString());
    } else {
      setSelectedSiswaIds([]);
    }
  }, [activeGroup]);

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setSelectedPlateNorm(null);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedPlateNorm(null);
    inputRef.current?.focus();
  };

  const handlePickSuggestion = (group: PlateMatchGroup) => {
    setQuery(
      group.platNomor ||
        getStudentDisplayTitle(group.siswaList[0] || {}, '')
    );
    setSelectedPlateNorm(group.normalizedPlate);
  };

  const handleQuickPlateTap = (platNomor: string, norm: string) => {
    setQuery(platNomor);
    setSelectedPlateNorm(norm);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && matches.length > 0 && !activeGroup) {
      handlePickSuggestion(matches[0]);
    }
  };

  const toggleSiswaSelection = (id: string) => {
    setSelectedSiswaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeQueue = antrean;

  const selectedInQueueCount = useMemo(() => {
    if (!activeGroup) return 0;
    return selectedSiswaIds.filter((id) =>
      activeQueue.some((q) => q.siswaId === id)
    ).length;
  }, [activeGroup, selectedSiswaIds, activeQueue]);

  // Compose WhatsApp Group message for currently selected students on result card
  const activeWaMessage = useMemo(() => {
    if (!activeGroup || selectedSiswaIds.length === 0) return '';
    const chosen = activeGroup.siswaList.filter((s) =>
      selectedSiswaIds.includes(s.id)
    );
    return buildWhatsAppGroupMessage({
      students: chosen.map((s) => ({
        namaSiswa: s.nama,
        kelas: s.kelas,
        jenjang: s.jenjang,
      })),
      platNomor: activeGroup.platNomor,
      jenisWarnaMobil: activeGroup.jenisWarnaMobil,
      namaWali: chosen[0]?.namaWali || '',
      waktuDipanggil: new Date().toISOString(),
      groupName: waSettings.groupName || undefined,
      includeVehicleInfo: waSettings.includeVehicleInfo,
      lang,
    });
  }, [activeGroup, lang, selectedSiswaIds, waSettings]);

  const safeGroupInviteUrl = sanitizeWhatsAppGroupUrl(waSettings.groupInviteLink);

  const handleCopyMessage = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 2200);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Kolom Kiri / Utama: Pencarian Plat Nomor & Kartu Hasil Instan */}
      <div className="space-y-5 lg:col-span-7">
        <section
          aria-label={t.gate.searchSectionAria}
          className="rounded-2xl border-2 border-[#0B1F3A] bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <label
                htmlFor="plate-search-input"
                className="font-display text-lg font-bold text-[#0B1F3A] sm:text-xl"
              >
                {t.gate.searchLabel}
              </label>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">
                {t.gate.searchHint}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenWaSettings}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {waSettings.groupName
                  ? t.gate.waGroupPrefix(waSettings.groupName)
                  : t.gate.setupWaGroup}
              </span>
              <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-4 h-6 w-6 text-[#0B1F3A]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="plate-search-input"
              type="text"
              value={query}
              onChange={handleQueryChange}
              onKeyDown={handleKeyDown}
              placeholder={t.gate.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="min-h-[64px] w-full rounded-xl border-2 border-slate-300 bg-slate-50 pl-13 pr-14 font-mono text-xl font-extrabold tracking-wide text-[#0B1F3A] placeholder:font-sans placeholder:text-base placeholder:font-medium placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none sm:text-2xl"
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                aria-label={t.common.clearSearch}
                className="absolute right-2 flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
              >
                <X className="h-6 w-6" />
              </button>
            )}
          </div>

          {/* Akses Cepat Plat Terdaftar saat kolom kosong */}
          {!query && quickPlates.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-slate-700">
                {t.gate.quickAccessTitle}
              </p>
              <div className="flex flex-wrap gap-2">
                {quickPlates.slice(0, 6).map((item) => (
                  <button
                    key={item.normalizedPlate}
                    type="button"
                    onClick={() =>
                      handleQuickPlateTap(item.platNomor, item.normalizedPlate)
                    }
                    className="flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-left transition-colors hover:border-[#0B1F3A] hover:bg-slate-100 active:scale-[0.99]"
                  >
                    <span className="font-mono text-sm font-bold tracking-wide text-[#0B1F3A] whitespace-nowrap">
                      {item.platNomor}
                    </span>
                    <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                      · {item.siswaNames.join(' & ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Saran Otomatis jika terdapat beberapa kecocokan */}
          {query && matches.length > 1 && !activeGroup && (
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
              <p className="text-sm font-semibold text-slate-700">
                {t.gate.multipleMatches(matches.length)}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {matches.map((group) => (
                  <button
                    key={group.normalizedPlate}
                    type="button"
                    onClick={() => handlePickSuggestion(group)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-left transition-colors hover:border-[#0B1F3A] hover:bg-blue-50"
                  >
                    <div className="min-w-0">
                      {(group.platNomor || group.jenisWarnaMobil) && (
                        <div className="flex flex-wrap items-center gap-2">
                          {group.platNomor && (
                            <span className="font-mono text-base font-extrabold text-[#0B1F3A]">
                              {group.platNomor}
                            </span>
                          )}
                          {group.jenisWarnaMobil && (
                            <span className="text-sm text-slate-600">
                              {group.platNomor ? `· ${group.jenisWarnaMobil}` : group.jenisWarnaMobil}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="mt-0.5 truncate text-base font-bold text-slate-900">
                        {group.siswaList
                          .map((s) => {
                            const title = getStudentDisplayTitle(
                              s,
                              t.common.unnamedRecord
                            );
                            const meta = [s.jenjang, s.kelas]
                              .filter(Boolean)
                              .join(' · ');
                            return meta ? `${title} (${meta})` : title;
                          })
                          .join(' & ')}
                      </p>
                    </div>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-[#0B1F3A]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Saran lain jika sudah ada 1 aktif namun ada kecocokan parsial lain */}
          {query && matches.length > 1 && activeGroup && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
              <span className="text-xs font-semibold text-slate-600">
                {t.gate.otherMatches}
              </span>
              {matches
                .filter((m) => m.normalizedPlate !== activeGroup.normalizedPlate)
                .map((group) => (
                  <button
                    key={group.normalizedPlate}
                    type="button"
                    onClick={() => handlePickSuggestion(group)}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-[#0B1F3A] hover:bg-slate-200 whitespace-nowrap"
                  >
                    {group.platNomor ||
                      group.siswaList
                        .map((s) =>
                          getStudentDisplayTitle(s, t.common.unnamedRecord)
                        )
                        .join(' & ')}
                  </button>
                ))}
            </div>
          )}

          {/* Tidak ada hasil */}
          {query.trim().length > 0 && matches.length === 0 && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <p className="font-display text-base font-bold">
                {t.gate.notFoundTitle(query)}
              </p>
              <p className="mt-1 text-sm text-amber-900">
                {t.gate.notFoundDesc}
              </p>
            </div>
          )}
        </section>

        {/* Kartu Informasi Besar (Hasil Instan) */}
        {activeGroup && (
          <section
            aria-label={t.gate.resultCardAria}
            className="rounded-2xl border-2 border-[#0B1F3A] bg-white p-5 shadow-md sm:p-6"
          >
            {/* Header Plat Nomor & Mobil */}
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                {activeGroup.platNomor ? (
                  <div className="rounded-xl bg-[#0B1F3A] px-4 py-2 font-mono text-2xl font-extrabold tracking-widest text-white tabular-nums sm:text-3xl">
                    {activeGroup.platNomor}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2 text-sm font-bold text-slate-700">
                    {t.gate.noPlateRegistered}
                  </div>
                )}
                <div>
                  {activeGroup.jenisWarnaMobil && (
                    <div className="flex items-center gap-1.5 text-base font-bold text-slate-900 sm:text-lg">
                      <Car className="h-5 w-5 shrink-0 text-[#0B1F3A]" aria-hidden="true" />
                      <span>{activeGroup.jenisWarnaMobil}</span>
                    </div>
                  )}
                  <p className="mt-0.5 text-sm font-medium text-slate-600 tabular-nums">
                    {t.gate.arrivedAtGate(formatShortTime(arrivalTimestamp, lang))}
                  </p>
                </div>
              </div>

              {activeGroup.siswaList.length > 1 && (
                <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
                  <Users className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    {t.gate.siblingsConnected(activeGroup.siswaList.length)}
                  </span>
                </div>
              )}
            </div>

            {/* Daftar Siswa Terhubung */}
            <div className="mt-4 space-y-3">
              {activeGroup.siswaList.map((siswa) => {
                const isSelected = selectedSiswaIds.includes(siswa.id);
                const queueItem = activeQueue.find((q) => q.siswaId === siswa.id);
                const otherVehicles = siswa.daftarKendaraan.filter(
                  (v) =>
                    (v.platNomor || v.jenisWarna) &&
                    normalizePlate(v.platNomor) !== activeGroup.normalizedPlate
                );

                return (
                  <div
                    key={siswa.id}
                    className={`rounded-xl border-2 p-4 transition-colors ${
                      isSelected
                        ? 'border-[#0B1F3A] bg-slate-50'
                        : 'border-slate-200 bg-white opacity-75'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        {activeGroup.siswaList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => toggleSiswaSelection(siswa.id)}
                            aria-pressed={isSelected}
                            aria-label={t.gate.selectStudentAria(
                              getStudentDisplayTitle(siswa, t.common.unnamedRecord)
                            )}
                            className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition-colors ${
                              isSelected
                                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                                : 'border-slate-300 bg-white text-transparent hover:border-slate-500'
                            }`}
                          >
                            <Check className="h-6 w-6" />
                          </button>
                        )}

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
                              {getStudentDisplayTitle(siswa, t.common.unnamedRecord)}
                            </h2>
                            {siswa.jenjang && (
                              <span
                                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold ${getLevelBadgeClasses(
                                  siswa.jenjang
                                )}`}
                              >
                                {siswa.jenjang}
                              </span>
                            )}
                            {siswa.kelas && (
                              <span className="text-lg font-bold text-blue-800 sm:text-xl">
                                {t.common.gradeLabel} {siswa.kelas}
                              </span>
                            )}
                          </div>

                          {(siswa.namaWali || siswa.whatsappDarurat) && (
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-slate-800">
                              {siswa.namaWali && (
                                <span className="inline-flex items-center gap-1.5 font-semibold">
                                  <User className="h-4 w-4 text-slate-600" aria-hidden="true" />
                                  {t.gate.guardianLabel(siswa.namaWali)}
                                </span>
                              )}
                              {siswa.whatsappDarurat && (
                                <a
                                  href={formatWhatsAppUrl(
                                    siswa.whatsappDarurat,
                                    getStudentDisplayTitle(siswa, t.common.unnamedRecord),
                                    lang
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-sm font-bold text-emerald-800 underline decoration-emerald-400 underline-offset-4 hover:text-emerald-950"
                                >
                                  <Phone className="h-4 w-4" aria-hidden="true" />
                                  {siswa.whatsappDarurat}
                                </a>
                              )}
                            </div>
                          )}

                          {otherVehicles.length > 0 && (
                            <p className="mt-2 text-sm text-slate-600">
                              {t.gate.otherRegisteredVehicles}{' '}
                              <span className="font-mono font-bold text-slate-800">
                                {otherVehicles
                                  .map((v) =>
                                    [v.platNomor, v.jenisWarna ? `(${v.jenisWarna})` : '']
                                      .filter(Boolean)
                                      .join(' ')
                                  )
                                  .join(' · ')}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      {queueItem && (
                        <div className="shrink-0 text-sm font-bold">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-2 text-amber-900">
                            <Megaphone className="h-4 w-4" aria-hidden="true" />
                            {t.gate.statusBeingCalled}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tombol Aksi Utama: Panggil Siswa + Panggil & Kirim WA */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={selectedSiswaIds.length === 0}
                onClick={() =>
                  onCallStudents(activeGroup, selectedSiswaIds, arrivalTimestamp)
                }
                className="flex min-h-[56px] flex-1 items-center justify-center gap-3 rounded-xl bg-[#0B1F3A] px-5 py-3.5 text-lg font-bold text-white shadow-sm transition-colors hover:bg-[#13325C] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 whitespace-nowrap"
              >
                <Volume2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <span>
                  {selectedInQueueCount > 0
                    ? t.gate.callAgainCount(selectedSiswaIds.length)
                    : selectedSiswaIds.length > 1
                      ? t.gate.callMultipleStudents(selectedSiswaIds.length)
                      : t.gate.callStudent}
                </span>
              </button>

              {activeWaMessage && !waServerStatus.configured && (
                <a
                  href={buildWhatsAppShareUrl(activeWaMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    onCallStudents(activeGroup, selectedSiswaIds, arrivalTimestamp)
                  }
                  className="flex min-h-[56px] flex-1 items-center justify-center gap-2.5 rounded-xl bg-emerald-700 px-5 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{t.gate.callAndSendWa}</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleClear}
                className="min-h-[56px] rounded-xl border-2 border-slate-300 bg-white px-5 py-3 text-base font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                {t.gate.searchAnother}
              </button>
            </div>

            {/* Pratinjau Teks Grup WA Ringkas */}
            {activeWaMessage && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="min-w-0 text-sm text-slate-700">
                  <span className="font-semibold text-slate-600">{t.gate.waGroupTextLabel} </span>
                  <span className="font-display font-extrabold text-[#0B1F3A]">
                    "{activeWaMessage.replace(/\n/g, ' · ')}"
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyMessage('active-card', activeWaMessage)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                  >
                    {copiedId === 'active-card' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        {t.common.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.common.copy}
                      </>
                    )}
                  </button>
                  {safeGroupInviteUrl && (
                    <a
                      href={safeGroupInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.gate.openGroup}
                    </a>
                  )}
                </div>
              </div>
            )}

            {isSpeaking && (
              <p className="mt-3 flex items-center gap-2 text-sm font-bold text-amber-800">
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.gate.speakingNotice}
              </p>
            )}
          </section>
        )}
      </div>

      {/* Kolom Kanan: Ringkasan Panggilan Aktif Real-Time */}
      <aside
        aria-label={t.gate.activeQueueAria}
        className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {t.gate.activeQueueTitle}
            </h2>
            <p className="text-sm text-slate-600 tabular-nums">
              {t.gate.waitingStudentsCount(activeQueue.length)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeQueue.length > 0 && (
              <button
                type="button"
                onClick={onClearQueue}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                {t.gate.clearBoardBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenWaitingBoard}
              className="min-h-[44px] rounded-xl border border-[#0B1F3A] px-3.5 py-2 text-sm font-bold text-[#0B1F3A] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              {t.gate.openTvScreen}
            </button>
          </div>
        </div>

        {activeQueue.length === 0 ? (
          <div className="py-10 text-center">
            <Clock
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-bold text-slate-800">
              {t.gate.emptyQueueTitle}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {t.gate.emptyQueueDesc}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {activeQueue.map((item) => {
              const displayTitle = getStudentDisplayTitle(
                item,
                t.common.unnamedRecord
              );
              const itemWaMessage = buildWhatsAppGroupMessage({
                students: [
                  {
                    namaSiswa: item.namaSiswa,
                    kelas: item.kelas,
                    jenjang: item.jenjang,
                  },
                ],
                platNomor: item.platNomor,
                jenisWarnaMobil: item.jenisWarnaMobil,
                namaWali: item.namaWali,
                waktuDipanggil: item.waktuDipanggil,
                groupName: waSettings.groupName || undefined,
                includeVehicleInfo: waSettings.includeVehicleInfo,
                lang,
              });

              return (
                <div
                  key={item.id}
                  className="rounded-xl border-2 border-amber-400 bg-amber-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xl font-extrabold text-slate-900">
                          {displayTitle}
                        </span>
                        {item.jenjang && (
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${getLevelBadgeClasses(
                              item.jenjang
                            )}`}
                          >
                            {item.jenjang}
                          </span>
                        )}
                        {item.kelas && (
                          <span className="text-sm font-bold text-slate-700">
                            {t.common.gradeLabel} {item.kelas}
                          </span>
                        )}
                      </div>
                      {(item.platNomor || item.jenisWarnaMobil) && (
                        <p className="mt-1 font-mono text-sm font-bold text-[#0B1F3A]">
                          {item.platNomor}
                          {item.platNomor && item.jenisWarnaMobil ? ' · ' : ''}
                          {item.jenisWarnaMobil && (
                            <span className="font-sans font-medium text-slate-700">
                              {item.jenisWarnaMobil}
                            </span>
                          )}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                        {item.namaWali
                          ? t.gate.calledAtGuardian(
                              formatShortTime(item.waktuDipanggil, lang),
                              item.namaWali
                            )
                          : t.gate.calledAt(formatShortTime(item.waktuDipanggil, lang))}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white whitespace-nowrap">
                        <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.gate.statusCalledBadge}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDismissItem(item.id)}
                        aria-label={t.gate.removeFromQueueAria(displayTitle)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-amber-200/70 hover:text-slate-900"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onRepeatCall(item)}
                      className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap"
                    >
                      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {t.gate.repeatBtn}
                    </button>

                    <a
                      href={buildWhatsAppShareUrl(itemWaMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {t.gate.sendWaBtn}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
};
