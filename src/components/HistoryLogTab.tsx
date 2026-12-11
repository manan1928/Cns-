import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { RiwayatItem } from '../types/pickup';
import {
  calculateDurationText,
  formatDateLong,
  formatTime,
  getLevelBadgeClasses,
  getStudentDisplayTitle,
  normalizePlate,
  toLocalDateInputValue,
} from '../utils/plateUtils';
import { ConfirmModal } from './ConfirmModal';

interface HistoryLogTabProps {
  lang: Language;
  riwayat: RiwayatItem[];
  onClearHistory: () => void;
}

export const HistoryLogTab: React.FC<HistoryLogTabProps> = ({
  lang,
  riwayat,
  onClearHistory,
}) => {
  const t = TRANSLATIONS[lang];
  const [dateFilter, setDateFilter] = useState<string>(''); // '' = Semua tanggal / All Dates
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const todayStr = toLocalDateInputValue(new Date());

  const filteredRiwayat = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    const normQ = normalizePlate(searchQuery);

    return riwayat.filter((item) => {
      if (dateFilter) {
        const itemDate = toLocalDateInputValue(new Date(item.waktuSelesai));
        if (itemDate !== dateFilter) return false;
      }

      if (q) {
        const matchText =
          item.namaSiswa.toUpperCase().includes(q) ||
          (item.jenjang && item.jenjang.toUpperCase().includes(q)) ||
          item.kelas.toUpperCase().includes(q) ||
          item.namaWali.toUpperCase().includes(q) ||
          item.jenisWarnaMobil.toUpperCase().includes(q);
        const matchPlate =
          normQ.length > 0 && normalizePlate(item.platNomor).includes(normQ);
        if (!matchText && !matchPlate) return false;
      }

      return true;
    });
  }, [riwayat, dateFilter, searchQuery]);

  const handleExportCsv = () => {
    const headers = t.history.csvHeaders;
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = filteredRiwayat.map((item) => [
      formatDateLong(item.waktuSelesai, lang),
      getStudentDisplayTitle(item, t.common.unnamedRecord),
      item.jenjang || '',
      item.kelas,
      item.platNomor,
      item.jenisWarnaMobil,
      item.namaWali,
      formatTime(item.waktuTibaGerbang, lang),
      formatTime(item.waktuDipanggil, lang),
      formatTime(item.waktuSelesai, lang),
      calculateDurationText(item.waktuTibaGerbang, item.waktuSelesai, lang),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${t.history.csvFilenamePrefix}-${dateFilter || t.history.csvAllSuffix}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Riwayat & Keamanan */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            {t.history.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {t.history.subtitle(filteredRiwayat.length, riwayat.length)}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={filteredRiwayat.length === 0}
            onClick={handleExportCsv}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#0B1F3A] bg-white px-4 py-2.5 text-sm font-bold text-[#0B1F3A] transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.history.downloadCsv}
          </button>

          {riwayat.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.history.clearLog}
            </button>
          )}
        </div>
      </div>

      {/* Filter Tanggal & Pencarian */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-300 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative flex items-center md:col-span-6">
          <Search
            className="pointer-events-none absolute left-4 h-5 w-5 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-11 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.common.clearSearch}
              className="absolute right-1.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 md:col-span-6 md:justify-end">
          <div className="relative flex flex-1 items-center sm:flex-initial">
            <Calendar
              className="pointer-events-none absolute left-3.5 h-5 w-5 text-slate-600"
              aria-hidden="true"
            />
            <input
              type="date"
              aria-label={t.history.dateFilterAria}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-3 text-sm font-bold text-slate-900 focus:border-[#0B1F3A] focus:bg-white focus:outline-none sm:w-auto"
            />
          </div>

          <button
            type="button"
            onClick={() => setDateFilter(todayStr)}
            className={`min-h-[48px] rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              dateFilter === todayStr
                ? 'bg-[#0B1F3A] text-white'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            {t.history.today}
          </button>

          <button
            type="button"
            onClick={() => setDateFilter('')}
            className={`min-h-[48px] rounded-xl px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              dateFilter === ''
                ? 'bg-[#0B1F3A] text-white'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            {t.history.allDates}
          </button>
        </div>
      </div>

      {/* Konten Log */}
      {filteredRiwayat.length === 0 ? (
        <div className="rounded-2xl border border-slate-300 bg-white p-10 text-center">
          <History className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="mt-3 font-display text-lg font-bold text-slate-900">
            {t.history.emptyTitle}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t.history.emptyDesc}
          </p>
        </div>
      ) : (
        <>
          {/* Tabel Desktop */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-300 bg-white shadow-sm md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3.5">{t.history.colDate}</th>
                  <th className="px-4 py-3.5">{t.history.colStudent}</th>
                  <th className="px-4 py-3.5">{t.history.colLevel}</th>
                  <th className="px-4 py-3.5">{t.history.colPlateVehicle}</th>
                  <th className="px-4 py-3.5">{t.history.colGuardian}</th>
                  <th className="px-4 py-3.5">{t.history.colArrivedGate}</th>
                  <th className="px-4 py-3.5">{t.history.colCalled}</th>
                  <th className="px-4 py-3.5">{t.history.colLoggedAt}</th>
                  <th className="px-4 py-3.5 text-right">{t.history.colDuration}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredRiwayat.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-medium text-slate-700 whitespace-nowrap tabular-nums">
                      {formatDateLong(item.waktuSelesai, lang)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-display font-extrabold text-[#0B1F3A]">
                        {getStudentDisplayTitle(item, t.common.unnamedRecord)}
                      </span>
                      {item.kelas && (
                        <span className="ml-2 font-semibold text-blue-800">
                          ({item.kelas})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {item.jenjang ? (
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-bold ${getLevelBadgeClasses(
                            item.jenjang
                          )}`}
                        >
                          {item.jenjang}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {item.platNomor || item.jenisWarnaMobil ? (
                        <>
                          {item.platNomor && (
                            <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
                              {item.platNomor}
                            </span>
                          )}
                          {item.jenisWarnaMobil && (
                            <span className={`${item.platNomor ? 'ml-2' : ''} text-slate-700`}>
                              {item.jenisWarnaMobil}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {item.namaWali || <span className="font-normal text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-slate-800 tabular-nums">
                      {formatTime(item.waktuTibaGerbang, lang)}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-amber-800 tabular-nums">
                      {formatTime(item.waktuDipanggil, lang)}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-emerald-800 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {formatTime(item.waktuSelesai, lang)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                      {calculateDurationText(item.waktuTibaGerbang, item.waktuSelesai, lang)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu Mobile */}
          <div className="space-y-3 md:hidden">
            {filteredRiwayat.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="font-display text-lg font-extrabold text-[#0B1F3A]">
                        {getStudentDisplayTitle(item, t.common.unnamedRecord)}
                      </h2>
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
                        <span className="text-sm font-bold text-blue-800">
                          · {t.common.gradeLabel} {item.kelas}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-600 tabular-nums">
                      {formatDateLong(item.waktuSelesai, lang)}
                      {item.namaWali ? ` · ${t.common.guardian}: ${item.namaWali}` : ''}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-800 tabular-nums">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {calculateDurationText(item.waktuTibaGerbang, item.waktuSelesai, lang)}
                  </span>
                </div>

                {(item.platNomor || item.jenisWarnaMobil) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.platNomor && (
                      <span className="rounded-lg bg-[#0B1F3A] px-2.5 py-1 font-mono text-xs font-extrabold text-white tabular-nums">
                        {item.platNomor}
                      </span>
                    )}
                    {item.jenisWarnaMobil && (
                      <span className="text-sm font-semibold text-slate-800">
                        {item.jenisWarnaMobil}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200 pt-3 text-center">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-500">
                      {t.history.mobileArrived}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {formatTime(item.waktuTibaGerbang, lang)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-amber-700">
                      {t.history.mobileCalled}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold text-amber-900 tabular-nums">
                      {formatTime(item.waktuDipanggil, lang)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-emerald-700">
                      {t.history.mobileLogged}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold text-emerald-900 tabular-nums">
                      {formatTime(item.waktuSelesai, lang)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <ConfirmModal
        lang={lang}
        open={confirmClearOpen}
        title={t.history.confirmClearTitle}
        description={t.history.confirmClearDesc}
        confirmLabel={t.history.confirmClearBtn}
        onConfirm={() => {
          onClearHistory();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
