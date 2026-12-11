import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CarFront,
  Database,
  Globe,
  History,
  MessageCircle,
  MonitorPlay,
  Tv,
  Volume2,
} from 'lucide-react';
import { AdminDataTab } from './components/AdminDataTab';
import { GateSearchTab } from './components/GateSearchTab';
import { HistoryLogTab } from './components/HistoryLogTab';
import { WaitingBoardTab } from './components/WaitingBoardTab';
import { WhatsAppGroupModal } from './components/WhatsAppGroupModal';
import { createInitialRiwayat, INITIAL_SISWA } from './data/initialData';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  ActiveTab,
  AntreanItem,
  PlateMatchGroup,
  RiwayatItem,
  Siswa,
  WhatsAppGroupSettings,
  WhatsAppServerStatus,
} from './types/pickup';
import {
  buildWhatsAppGroupMessage,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  getStudentDisplayTitle,
  speakAnnouncement,
  toLocalDateInputValue,
} from './utils/plateUtils';

const LOGO_URL = '/assets/aistudio/IMG_9eaf1657-4dcb-4223-ab16-6042e8d955ae_3ac69653.jpg';

const STORAGE_KEYS = {
  SISWA: 'gerbangsekolah_siswa_v1',
  ANTREAN: 'gerbangsekolah_antrean_v1',
  RIWAYAT: 'gerbangsekolah_riwayat_v1',
  AUTOSPEAK: 'gerbangsekolah_autospeak_v1',
  WAGROUP: 'gerbangsekolah_wagroup_v2',
  LANG: 'gerbangsekolah_lang_v1',
} as const;

const DEFAULT_WA_SETTINGS: WhatsAppGroupSettings = {
  groupName: 'Grup Penjemputan Cahaya Bangsa',
  groupInviteLink: '',
  autoCopyOnCall: true,
  includeVehicleInfo: false,
};

const CHANNEL_NAME = 'gerbangsekolah_sync_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gerbang');
  const [isTvMode, setIsTvMode] = useState(false);
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [lang, setLang] = useState<Language>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.LANG, 'id');
    return saved === 'en' ? 'en' : 'id';
  });

  const t = TRANSLATIONS[lang];

  const [siswaList, setSiswaList] = useState<Siswa[]>(() =>
    readStorage<Siswa[]>(STORAGE_KEYS.SISWA, INITIAL_SISWA)
  );

  const [antrean, setAntrean] = useState<AntreanItem[]>(() => {
    const saved = readStorage<Array<Omit<AntreanItem, 'status'> & { status?: string }>>(
      STORAGE_KEYS.ANTREAN,
      []
    );
    return saved
      .filter((item) => item.status !== 'selesai')
      .map((item) => ({ ...item, status: 'dipanggil' as const }));
  });

  const [riwayat, setRiwayat] = useState<RiwayatItem[]>(() =>
    readStorage<RiwayatItem[]>(STORAGE_KEYS.RIWAYAT, createInitialRiwayat())
  );

  const [autoSpeakOnSync, setAutoSpeakOnSync] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.AUTOSPEAK, true)
  );

  const [waSettings, setWaSettings] = useState<WhatsAppGroupSettings>(() =>
    readStorage<WhatsAppGroupSettings>(STORAGE_KEYS.WAGROUP, DEFAULT_WA_SETTINGS)
  );

  const [waServerStatus, setWaServerStatus] = useState<WhatsAppServerStatus>({
    configured: false,
    hasGroupId: false,
    groupName: null,
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [toast, setToast] = useState<{ message: string; waShareUrl?: string } | null>(
    null
  );

  const channelRef = useRef<BroadcastChannel | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, waShareUrl?: string) => {
    setToast({ message, waShareUrl });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5200);
  }, []);

  // Warm up speech synthesis voices & check server-side WhatsApp Gateway status
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }

    fetch('/api/whatsapp/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WhatsAppServerStatus | null) => {
        if (data && typeof data.configured === 'boolean') {
          setWaServerStatus(data);
        }
      })
      .catch(() => {
        // Fallback smoothly when backend status isn't reachable
      });
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SISWA, JSON.stringify(siswaList));
    } catch {
      // ignore storage quota errors
    }
  }, [siswaList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ANTREAN, JSON.stringify(antrean));
    } catch {
      // ignore storage quota errors
    }
  }, [antrean]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.RIWAYAT, JSON.stringify(riwayat));
    } catch {
      // ignore storage quota errors
    }
  }, [riwayat]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.AUTOSPEAK,
        JSON.stringify(autoSpeakOnSync)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [autoSpeakOnSync]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.WAGROUP,
        JSON.stringify(waSettings)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [waSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(lang));
    } catch {
      // ignore storage quota errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const triggerSpeech = useCallback(
    (
      items: Array<{ namaSiswa: string; kelas: string; platNomor?: string }>,
      speechLang?: Language
    ) => {
      speakAnnouncement(items, {
        lang: speechLang ?? lang,
        withChime: true,
        onStart: (text) => {
          setIsSpeaking(true);
          setLastSpokenText(text);
        },
        onEnd: () => {
          setIsSpeaking(false);
        },
      });
    },
    [lang]
  );

  // Real-time cross-tab synchronization (Gate Mobile <-> Waiting Room TV Monitor)
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        const data = event.data as
          | {
              type: 'SYNC_STATE';
              siswaList: Siswa[];
              antrean: AntreanItem[];
              riwayat: RiwayatItem[];
            }
          | {
              type: 'ANNOUNCE';
              items: Array<{ namaSiswa: string; kelas: string; platNomor?: string }>;
              lang?: Language;
            }
          | { type: 'SYNC_LANG'; lang: Language };

        if (data.type === 'SYNC_STATE') {
          setSiswaList(data.siswaList);
          setAntrean(data.antrean);
          setRiwayat(data.riwayat);
        } else if (data.type === 'ANNOUNCE' && autoSpeakOnSync) {
          triggerSpeech(data.items, data.lang);
        } else if (data.type === 'SYNC_LANG') {
          setLang(data.lang);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === STORAGE_KEYS.SISWA) {
          setSiswaList(JSON.parse(e.newValue) as Siswa[]);
        } else if (e.key === STORAGE_KEYS.ANTREAN) {
          setAntrean(JSON.parse(e.newValue) as AntreanItem[]);
        } else if (e.key === STORAGE_KEYS.RIWAYAT) {
          setRiwayat(JSON.parse(e.newValue) as RiwayatItem[]);
        } else if (e.key === STORAGE_KEYS.WAGROUP) {
          setWaSettings(JSON.parse(e.newValue) as WhatsAppGroupSettings);
        } else if (e.key === STORAGE_KEYS.LANG) {
          const nextLang = JSON.parse(e.newValue) as string;
          if (nextLang === 'id' || nextLang === 'en') {
            setLang(nextLang);
          }
        }
      } catch {
        // ignore parse errors
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      channelRef.current?.close();
    };
  }, [autoSpeakOnSync, triggerSpeech]);

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
    channelRef.current?.postMessage({ type: 'SYNC_LANG', lang: nextLang });
  }, []);

  const broadcastSync = useCallback(
    (nextSiswa: Siswa[], nextAntrean: AntreanItem[], nextRiwayat: RiwayatItem[]) => {
      channelRef.current?.postMessage({
        type: 'SYNC_STATE',
        siswaList: nextSiswa,
        antrean: nextAntrean,
        riwayat: nextRiwayat,
      });
    },
    []
  );

  const dispatchWhatsAppGroup = useCallback(
    async (params: {
      students: Array<{ namaSiswa: string; kelas: string; jenjang?: string }>;
      platNomor: string;
      jenisWarnaMobil: string;
      namaWali: string;
      waktuDipanggil: string;
      baseToast: string;
    }) => {
      const waMessage = buildWhatsAppGroupMessage({
        students: params.students,
        platNomor: params.platNomor,
        jenisWarnaMobil: params.jenisWarnaMobil,
        namaWali: params.namaWali,
        waktuDipanggil: params.waktuDipanggil,
        groupName: waSettings.groupName || undefined,
        includeVehicleInfo: waSettings.includeVehicleInfo,
        lang,
      });

      const shareUrl = buildWhatsAppShareUrl(waMessage);

      let copied = false;
      if (waSettings.autoCopyOnCall) {
        copied = await copyTextToClipboard(waMessage);
      }

      if (waServerStatus.configured) {
        try {
          const res = await fetch('/api/whatsapp/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: waMessage,
              students: params.students,
              platNomor: params.platNomor,
              jenisWarnaMobil: params.jenisWarnaMobil,
              namaWali: params.namaWali,
              waktuDipanggil: params.waktuDipanggil,
            }),
          });
          if (res.ok) {
            showToast(`${params.baseToast} · ${t.toasts.sentAutoWa}`);
            return;
          }
        } catch {
          // fallback to direct WA link toast
        }
      }

      showToast(
        copied
          ? `${params.baseToast} · ${t.toasts.waCopied}`
          : params.baseToast,
        shareUrl
      );
    },
    [lang, showToast, t.toasts.sentAutoWa, t.toasts.waCopied, waServerStatus.configured, waSettings]
  );

  const handleCallStudents = (
    group: PlateMatchGroup,
    selectedSiswaIds: string[],
    arrivalTimeIso: string
  ) => {
    const callTime = new Date().toISOString();
    const chosenStudents = group.siswaList.filter((s) =>
      selectedSiswaIds.includes(s.id)
    );
    if (chosenStudents.length === 0) return;

    const nextAntrean = [...antrean];
    const newLogs: RiwayatItem[] = [];
    const spokenItems: Array<{
      namaSiswa: string;
      kelas: string;
      jenjang?: string;
      platNomor?: string;
    }> = [];

    for (const siswa of chosenStudents) {
      spokenItems.push({
        namaSiswa: siswa.nama,
        kelas: siswa.kelas,
        jenjang: siswa.jenjang,
        platNomor: group.platNomor,
      });
      const existingIdx = nextAntrean.findIndex((q) => q.siswaId === siswa.id);

      if (existingIdx >= 0) {
        nextAntrean[existingIdx] = {
          ...nextAntrean[existingIdx],
          namaSiswa: siswa.nama,
          jenjang: siswa.jenjang,
          kelas: siswa.kelas,
          platNomor: group.platNomor,
          jenisWarnaMobil: group.jenisWarnaMobil,
          waktuDipanggil: callTime,
          jumlahPanggilan: nextAntrean[existingIdx].jumlahPanggilan + 1,
        };
      } else {
        nextAntrean.unshift({
          id: `antrean-${Date.now()}-${siswa.id}`,
          siswaId: siswa.id,
          namaSiswa: siswa.nama,
          jenjang: siswa.jenjang,
          kelas: siswa.kelas,
          platNomor: group.platNomor,
          jenisWarnaMobil: group.jenisWarnaMobil,
          namaWali: siswa.namaWali,
          whatsappDarurat: siswa.whatsappDarurat,
          status: 'dipanggil',
          waktuTibaGerbang: arrivalTimeIso,
          waktuDipanggil: callTime,
          jumlahPanggilan: 1,
        });
      }

      newLogs.push({
        id: `riwayat-${Date.now()}-${siswa.id}-${Math.random().toString(36).slice(2, 6)}`,
        siswaId: siswa.id,
        namaSiswa: siswa.nama,
        jenjang: siswa.jenjang,
        kelas: siswa.kelas,
        platNomor: group.platNomor,
        jenisWarnaMobil: group.jenisWarnaMobil,
        namaWali: siswa.namaWali,
        whatsappDarurat: siswa.whatsappDarurat,
        waktuTibaGerbang: arrivalTimeIso,
        waktuDipanggil: callTime,
        waktuSelesai: callTime,
      });
    }

    const nextRiwayat = [...newLogs, ...riwayat];
    setAntrean(nextAntrean);
    setRiwayat(nextRiwayat);
    broadcastSync(siswaList, nextAntrean, nextRiwayat);

    if (autoSpeakOnSync) {
      triggerSpeech(spokenItems, lang);
    }
    channelRef.current?.postMessage({
      type: 'ANNOUNCE',
      items: spokenItems,
      lang,
    });

    const namesText = chosenStudents
      .map((s) => getStudentDisplayTitle(s, t.common.unnamedRecord))
      .join(' & ');
    void dispatchWhatsAppGroup({
      students: spokenItems,
      platNomor: group.platNomor,
      jenisWarnaMobil: group.jenisWarnaMobil,
      namaWali: chosenStudents[0].namaWali,
      waktuDipanggil: callTime,
      baseToast: t.toasts.callingStudents(namesText, group.platNomor || undefined),
    });
  };

  const handleRepeatCall = (item: AntreanItem) => {
    const nowIso = new Date().toISOString();
    const nextAntrean = antrean.map((q) =>
      q.id === item.id
        ? {
            ...q,
            waktuDipanggil: nowIso,
            jumlahPanggilan: q.jumlahPanggilan + 1,
          }
        : q
    );
    setAntrean(nextAntrean);
    broadcastSync(siswaList, nextAntrean, riwayat);

    const payload = [
      {
        namaSiswa: item.namaSiswa,
        kelas: item.kelas,
        jenjang: item.jenjang,
        platNomor: item.platNomor,
      },
    ];
    triggerSpeech(payload, lang);
    channelRef.current?.postMessage({ type: 'ANNOUNCE', items: payload, lang });

    void dispatchWhatsAppGroup({
      students: payload,
      platNomor: item.platNomor,
      jenisWarnaMobil: item.jenisWarnaMobil,
      namaWali: item.namaWali,
      waktuDipanggil: nowIso,
      baseToast: t.toasts.repeatingCall(
        getStudentDisplayTitle(item, t.common.unnamedRecord)
      ),
    });
  };

  const handleDismissQueueItem = (id: string) => {
    const target = antrean.find((q) => q.id === id);
    const nextAntrean = antrean.filter((q) => q.id !== id);
    setAntrean(nextAntrean);
    broadcastSync(siswaList, nextAntrean, riwayat);
    if (target) {
      showToast(
        t.toasts.dismissedFromBoard(
          getStudentDisplayTitle(target, t.common.unnamedRecord)
        )
      );
    }
  };

  const handleClearQueue = () => {
    setAntrean([]);
    broadcastSync(siswaList, [], riwayat);
    showToast(t.toasts.boardCleared);
  };

  // CRUD Siswa
  const handleAddSiswa = (payload: Omit<Siswa, 'id'>) => {
    const newSiswa: Siswa = {
      ...payload,
      id: `siswa-${Date.now()}`,
    };
    const nextSiswa = [newSiswa, ...siswaList];
    setSiswaList(nextSiswa);
    broadcastSync(nextSiswa, antrean, riwayat);
    showToast(
      t.toasts.studentAdded(
        getStudentDisplayTitle(newSiswa, t.common.unnamedRecord)
      )
    );
  };

  const handleUpdateSiswa = (updated: Siswa) => {
    const nextSiswa = siswaList.map((s) => (s.id === updated.id ? updated : s));
    setSiswaList(nextSiswa);
    broadcastSync(nextSiswa, antrean, riwayat);
    showToast(
      t.toasts.studentUpdated(
        getStudentDisplayTitle(updated, t.common.unnamedRecord)
      )
    );
  };

  const handleDeleteSiswa = (id: string) => {
    const target = siswaList.find((s) => s.id === id);
    const nextSiswa = siswaList.filter((s) => s.id !== id);
    setSiswaList(nextSiswa);
    broadcastSync(nextSiswa, antrean, riwayat);
    if (target) {
      showToast(
        t.toasts.studentDeleted(
          getStudentDisplayTitle(target, t.common.unnamedRecord)
        )
      );
    }
  };

  const handleResetDummyData = () => {
    setSiswaList(INITIAL_SISWA);
    broadcastSync(INITIAL_SISWA, antrean, riwayat);
    showToast(t.toasts.resetSampleDone);
  };

  const handleClearHistory = () => {
    setRiwayat([]);
    broadcastSync(siswaList, antrean, []);
    showToast(t.toasts.historyCleared);
  };

  const handleToggleTvMode = () => {
    const nextTv = !isTvMode;
    setIsTvMode(nextTv);
    if (nextTv) {
      setActiveTab('antrean');
      try {
        if (
          document.documentElement.requestFullscreen &&
          !document.fullscreenElement
        ) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch {
        // fallback cleanly to fixed overlay
      }
    } else {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {
        // ignore
      }
    }
  };

  const activeQueueCount = antrean.length;

  const todayCallCount = useMemo(() => {
    const today = toLocalDateInputValue(new Date());
    return riwayat.filter(
      (item) => toLocalDateInputValue(new Date(item.waktuDipanggil)) === today
    ).length;
  }, [riwayat]);

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    shortLabel: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'gerbang', label: t.nav.gate, shortLabel: t.nav.gateShort, Icon: CarFront },
    { id: 'antrean', label: t.nav.board, shortLabel: t.nav.boardShort, Icon: MonitorPlay },
    { id: 'admin', label: t.nav.admin, shortLabel: t.nav.adminShort, Icon: Database },
    { id: 'riwayat', label: t.nav.history, shortLabel: t.nav.historyShort, Icon: History },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-8">
      {/* Top Bar Contract (Desktop: 3 zona; Mobile: ringkas 56px) */}
      {!isTvMode && (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 md:gap-5">
            {/* Zona 1: School Logo & Brand */}
            <button
              type="button"
              onClick={() => setActiveTab('gerbang')}
              className="flex min-w-0 items-center gap-2.5 text-left shrink-0"
            >
              <img
                src={LOGO_URL}
                alt={t.common.brandName}
                className="h-10 w-auto shrink-0 rounded-md object-contain sm:h-11"
              />
              <span className="hidden font-display text-base font-extrabold tracking-tight text-[#0B1F3A] whitespace-nowrap sm:inline lg:text-lg">
                {t.common.brandName}
              </span>
            </button>

            {/* Zona 2: 4 single-line nav links (Desktop) */}
            <nav
              aria-label={t.nav.mainAria}
              className="hidden items-center gap-5 md:flex lg:gap-6"
            >
              {navItems.map(({ id, label }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`relative min-h-[44px] px-1 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-[#0B1F3A]'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    <span>
                      {label}
                      {id === 'antrean' && activeQueueCount > 0
                        ? ` (${activeQueueCount})`
                        : ''}
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0B1F3A]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zona 3: Language Switcher + Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label={lang === 'id' ? t.nav.switchToEnglish : t.nav.switchToIndonesian}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-300 bg-slate-100 p-1 sm:min-h-[44px]"
              >
                <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-slate-600 sm:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => handleChangeLang('id')}
                  aria-pressed={lang === 'id'}
                  className={`min-h-[32px] rounded-lg px-2 text-xs font-extrabold transition-colors whitespace-nowrap sm:px-2.5 ${
                    lang === 'id'
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`min-h-[32px] rounded-lg px-2 text-xs font-extrabold transition-colors whitespace-nowrap sm:px-2.5 ${
                    lang === 'en'
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleTvMode}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#13325C] whitespace-nowrap shrink-0 sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-sm"
              >
                <Tv className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.nav.tvScreen}</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Toast Umpan Balik + Aksi Kirim WhatsApp */}
      {toast && !isTvMode && (
        <div
          role="status"
          className="fixed bottom-20 left-4 right-4 z-40 mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-bold text-white shadow-lg md:bottom-6 md:left-auto md:right-6"
        >
          <div className="flex items-center gap-2.5">
            <Volume2
              className="h-5 w-5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>{toast.message}</span>
          </div>
          {toast.waShareUrl && (
            <a
              href={toast.waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.toasts.openWhatsApp}
            </a>
          )}
        </div>
      )}

      {/* Konten Utama */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        {activeTab === 'gerbang' && (
          <GateSearchTab
            lang={lang}
            siswaList={siswaList}
            antrean={antrean}
            isSpeaking={isSpeaking}
            waSettings={waSettings}
            waServerStatus={waServerStatus}
            onCallStudents={handleCallStudents}
            onRepeatCall={handleRepeatCall}
            onDismissItem={handleDismissQueueItem}
            onClearQueue={handleClearQueue}
            onOpenWaitingBoard={() => {
              setActiveTab('antrean');
              setIsTvMode(true);
            }}
            onOpenWaSettings={() => setWaModalOpen(true)}
          />
        )}

        {activeTab === 'antrean' && (
          <WaitingBoardTab
            lang={lang}
            logoUrl={LOGO_URL}
            onChangeLang={handleChangeLang}
            antrean={antrean}
            todayCallCount={todayCallCount}
            autoSpeakOnSync={autoSpeakOnSync}
            isSpeaking={isSpeaking}
            lastSpokenText={lastSpokenText}
            isTvMode={isTvMode}
            waSettings={waSettings}
            onToggleTvMode={handleToggleTvMode}
            onToggleAutoSpeak={() => setAutoSpeakOnSync((prev) => !prev)}
            onRepeatCall={handleRepeatCall}
            onDismissItem={handleDismissQueueItem}
            onClearQueue={handleClearQueue}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDataTab
            lang={lang}
            siswaList={siswaList}
            onAddSiswa={handleAddSiswa}
            onUpdateSiswa={handleUpdateSiswa}
            onDeleteSiswa={handleDeleteSiswa}
            onResetDummyData={handleResetDummyData}
          />
        )}

        {activeTab === 'riwayat' && (
          <HistoryLogTab
            lang={lang}
            riwayat={riwayat}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Modal Pengaturan Grup WhatsApp */}
      <WhatsAppGroupModal
        lang={lang}
        open={waModalOpen}
        settings={waSettings}
        serverStatus={waServerStatus}
        onSave={(next) => {
          setWaSettings(next);
          showToast(t.toasts.waSettingsSaved);
        }}
        onClose={() => setWaModalOpen(false)}
      />

      {/* Navigasi Bawah Khusus Mobile (Thumb Zone, tinggi 64px <= 15% viewport cap) */}
      {!isTvMode && (
        <nav
          aria-label={t.nav.mobileAria}
          className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
        >
          {navItems.map(({ id, shortLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  active
                    ? 'font-extrabold text-[#0B1F3A]'
                    : 'font-medium text-slate-600'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] leading-tight whitespace-nowrap">
                  {shortLabel}
                  {id === 'antrean' && activeQueueCount > 0
                    ? ` (${activeQueueCount})`
                    : ''}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
