import React, { useEffect, useMemo, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Copy,
  Maximize2,
  Megaphone,
  MessageCircle,
  Minimize2,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { AntreanItem, WhatsAppGroupSettings } from '../types/pickup';
import {
  buildWhatsAppGroupMessage,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  formatTime,
  getLevelBadgeClasses,
  getStudentDisplayTitle,
} from '../utils/plateUtils';

interface WaitingBoardTabProps {
  lang: Language;
  logoUrl: string;
  onChangeLang: (lang: Language) => void;
  antrean: AntreanItem[];
  todayCallCount: number;
  autoSpeakOnSync: boolean;
  isSpeaking: boolean;
  lastSpokenText: string;
  isTvMode: boolean;
  waSettings: WhatsAppGroupSettings;
  onToggleTvMode: () => void;
  onToggleAutoSpeak: () => void;
  onRepeatCall: (item: AntreanItem) => void;
  onDismissItem: (id: string) => void;
  onClearQueue: () => void;
}

export const WaitingBoardTab: React.FC<WaitingBoardTabProps> = ({
  lang,
  logoUrl,
  onChangeLang,
  antrean,
  todayCallCount,
  autoSpeakOnSync,
  isSpeaking,
  lastSpokenText,
  isTvMode,
  waSettings,
  onToggleTvMode,
  onToggleAutoSpeak,
  onRepeatCall,
  onDismissItem,
  onClearQueue,
}) => {
  const t = TRANSLATIONS[lang];
  const [now, setNow] = useState<Date>(() => new Date());
  const [copiedBulk, setCopiedBulk] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Sort newest calls first
  const sortedQueue = useMemo(() => {
    return [...antrean].sort(
      (a, b) =>
        new Date(b.waktuDipanggil).getTime() -
        new Date(a.waktuDipanggil).getTime()
    );
  }, [antrean]);

  const bulkWaMessage = useMemo(() => {
    if (sortedQueue.length === 0) return '';
    return sortedQueue
      .map((item) =>
        buildWhatsAppGroupMessage({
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
          includeVehicleInfo: waSettings.includeVehicleInfo,
          lang,
        })
      )
      .join('\n');
  }, [sortedQueue, lang, waSettings.includeVehicleInfo]);

  const handleCopyBulk = async () => {
    if (!bulkWaMessage) return;
    const ok = await copyTextToClipboard(bulkWaMessage);
    if (ok) {
      setCopiedBulk(true);
      window.setTimeout(() => setCopiedBulk(false), 2000);
    }
  };

  const formattedClock = now.toLocaleTimeString(
    lang === 'en' ? 'en-US' : 'id-ID',
    {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }
  );

  const formattedDate = now.toLocaleDateString(
    lang === 'en' ? 'en-US' : 'id-ID',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  return (
    <div
      className={
        isTvMode
          ? 'fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#0B1F3A] p-4 text-white sm:p-8'
          : 'space-y-6'
      }
    >
      {/* Header Papan Ruang Tunggu */}
      <div
        className={`flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between ${
          isTvMode
            ? 'border border-white/20 bg-[#102A43]'
            : 'border-2 border-[#0B1F3A] bg-[#0B1F3A] text-white'
        }`}
      >
        <div className="flex items-center gap-3.5">
          {isTvMode && (
            <img
              src={logoUrl}
              alt={t.common.brandName}
              className="h-12 w-auto shrink-0 rounded-xl bg-white p-1 object-contain sm:h-14"
            />
          )}
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {isTvMode ? `${t.common.brandName} · ${t.board.title}` : t.board.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-blue-100 sm:text-base">
              {t.board.subtitle(formattedDate)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-white/10 px-4 py-2 font-mono text-2xl font-extrabold tracking-wider text-white tabular-nums sm:text-3xl">
            {formattedClock}
          </div>

          {isTvMode && (
            <div
              role="group"
              aria-label={
                lang === 'id'
                  ? t.nav.switchToEnglish
                  : t.nav.switchToIndonesian
              }
              className="inline-flex min-h-[48px] items-center rounded-xl border border-white/25 bg-white/10 p-1"
            >
              <button
                type="button"
                onClick={() => onChangeLang('id')}
                aria-pressed={lang === 'id'}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  lang === 'id'
                    ? 'bg-white text-[#0B1F3A]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-[#0B1F3A]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleAutoSpeak}
            aria-pressed={autoSpeakOnSync}
            className={`flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors whitespace-nowrap ${
              autoSpeakOnSync
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            {autoSpeakOnSync ? (
              <>
                <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t.board.autoSpeakOn}
              </>
            ) : (
              <>
                <VolumeX className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t.board.autoSpeakOff}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTvMode}
            className="flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0B1F3A] transition-colors hover:bg-blue-50 whitespace-nowrap"
          >
            {isTvMode ? (
              <>
                <Minimize2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t.board.exitTvMode}
              </>
            ) : (
              <>
                <Maximize2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t.board.enterTvMode}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Ringkasan Panggilan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border-2 border-amber-400 bg-amber-50 px-5 py-4 text-amber-950">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Megaphone className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-amber-900">
                {t.board.activeCallsTitle}
              </p>
              <p className="text-xs font-medium text-amber-800">
                {t.board.activeCallsDesc}
              </p>
            </div>
          </div>
          <span className="font-mono text-3xl font-extrabold tabular-nums">
            {sortedQueue.length}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-blue-400 bg-blue-50 px-5 py-4 text-blue-950">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white">
              <Volume2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-blue-900">
                {t.board.todayCallsTitle}
              </p>
              <p className="text-xs font-medium text-blue-800">
                {t.board.todayCallsDesc}
              </p>
            </div>
          </div>
          <span className="font-mono text-3xl font-extrabold tabular-nums">
            {todayCallCount}
          </span>
        </div>
      </div>

      {/* Bar Bagikan Daftar Antrean ke Grup WA (Mode Normal) */}
      {!isTvMode && sortedQueue.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-bold text-emerald-950">
            {t.board.bulkShareText(sortedQueue.length)}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={buildWhatsAppShareUrl(bulkWaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.board.sendAllToWa}
            </a>
            <button
              type="button"
              onClick={handleCopyBulk}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2 text-sm font-bold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap"
            >
              {copiedBulk ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.common.copied}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.board.copyList}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClearQueue}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.board.clearBoardBtn}
            </button>
          </div>
        </div>
      )}

      {/* Banner Pengumuman Suara Aktif */}
      {isSpeaking && lastSpokenText && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border-2 border-amber-400 bg-amber-100 px-5 py-4 text-amber-950"
        >
          <Volume2 className="h-7 w-7 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              {t.board.voiceBannerTitle}
            </p>
            <p className="font-display text-xl font-extrabold sm:text-2xl">
              "{lastSpokenText}"
            </p>
          </div>
        </div>
      )}

      {/* Daftar Panggilan Layar Besar */}
      {sortedQueue.length === 0 ? (
        <div
          className={`rounded-2xl border-2 border-dashed p-12 text-center ${
            isTvMode
              ? 'border-white/25 bg-[#102A43] text-white'
              : 'border-slate-300 bg-white text-slate-900'
          }`}
        >
          <Car
            className={`mx-auto h-14 w-14 ${
              isTvMode ? 'text-blue-200' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <h2 className="mt-4 font-display text-2xl font-bold">
            {t.board.emptyTitle}
          </h2>
          <p
            className={`mt-2 text-base ${
              isTvMode ? 'text-blue-100' : 'text-slate-600'
            }`}
          >
            {t.board.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sortedQueue.map((item) => {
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
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-amber-500 bg-white text-slate-900 shadow-sm"
              >
                {/* Strip Status Kontras Tinggi */}
                <div className="flex items-center justify-between gap-2 bg-amber-500 px-5 py-3 text-slate-950">
                  <span className="inline-flex items-center gap-2 text-base font-extrabold tracking-wide">
                    <Megaphone className="h-5 w-5 shrink-0" aria-hidden="true" />
                    {t.board.statusCalled}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {formatTime(item.waktuDipanggil, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDismissItem(item.id)}
                      aria-label={t.board.dismissCardAria(displayTitle)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/10 text-slate-950 transition-colors hover:bg-slate-950/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Konten Utama untuk Dibaca dari Jarak Jauh */}
                <div className="p-5">
                  {item.jenjang && (
                    <span
                      className={`mb-2 inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold ${getLevelBadgeClasses(
                        item.jenjang
                      )}`}
                    >
                      {item.jenjang}
                    </span>
                  )}
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
                      {displayTitle}
                    </h2>
                    {item.kelas && (
                      <span className="text-xl font-extrabold text-blue-800 sm:text-2xl">
                        {t.common.gradeLabel} {item.kelas}
                      </span>
                    )}
                  </div>

                  {(item.platNomor || item.jenisWarnaMobil) && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
                      {item.platNomor && (
                        <span className="rounded-xl bg-[#0B1F3A] px-3.5 py-1.5 font-mono text-xl font-extrabold tracking-wider text-white tabular-nums">
                          {item.platNomor}
                        </span>
                      )}
                      {item.jenisWarnaMobil && (
                        <span className="text-base font-bold text-slate-800">
                          {item.jenisWarnaMobil}
                        </span>
                      )}
                    </div>
                  )}

                  {(item.namaWali || item.jumlahPanggilan > 1) && (
                    <p className="mt-2.5 text-sm font-medium text-slate-600">
                      {item.namaWali && (
                        <>
                          {t.board.guardianLabel}{' '}
                          <span className="font-bold text-slate-900">
                            {item.namaWali}
                          </span>
                        </>
                      )}
                      {item.jumlahPanggilan > 1 && (
                        <span className="tabular-nums">
                          {item.namaWali ? ' ' : ''}
                          {t.board.callOrdinal(item.jumlahPanggilan)}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* Tombol Aksi: Hanya Panggil Ulang & Kirim WA */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 bg-slate-50 p-4">
                  <button
                    type="button"
                    onClick={() => onRepeatCall(item)}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-[#0B1F3A] transition-colors hover:bg-slate-100 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t.board.repeatCallBtn}
                  </button>

                  <a
                    href={buildWhatsAppShareUrl(itemWaMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t.board.sendToWaGroupBtn}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
