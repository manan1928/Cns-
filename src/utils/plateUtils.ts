import { Language } from '../i18n/translations';
import { EducationLevel, PlateMatchGroup, Siswa } from '../types/pickup';

/**
 * Normalizes license plate input for space- and punctuation-tolerant matching.
 * Example: "be 1234 yh" -> "BE1234YH"
 */
export function normalizePlate(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Formats a plate string neatly when typed without spaces if possible.
 */
export function formatPlateDisplay(raw: string): string {
  const clean = normalizePlate(raw);
  const match = clean.match(/^([A-Z]{1,2})(\d{1,4})([A-Z]{0,3})$/);
  if (match) {
    return [match[1], match[2], match[3]].filter(Boolean).join(' ');
  }
  return raw.toUpperCase().trim();
}

export function getStudentDisplayTitle(
  student: {
    nama?: string;
    namaSiswa?: string;
    kelas?: string;
    platNomor?: string;
    jenisWarnaMobil?: string;
    namaWali?: string;
  },
  fallback = 'Siswa'
): string {
  const name = (student.nama ?? student.namaSiswa ?? '').trim();
  if (name) return name;
  if (student.platNomor?.trim()) return student.platNomor.trim();
  if (student.kelas?.trim()) return student.kelas.trim();
  if (student.namaWali?.trim()) return student.namaWali.trim();
  if (student.jenisWarnaMobil?.trim()) return student.jenisWarnaMobil.trim();
  return fallback;
}

export function getLevelBadgeClasses(jenjang?: EducationLevel | ''): string {
  switch (jenjang) {
    case 'Preschool':
      return 'border-amber-300 bg-amber-50 text-amber-800';
    case 'Elementary School':
      return 'border-blue-300 bg-blue-50 text-blue-800';
    case 'Junior High School':
      return 'border-emerald-300 bg-emerald-50 text-emerald-800';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-600';
  }
}

/**
 * Groups matching students by matched vehicle plate number.
 * Supports both multi-student (siblings sharing a plate) and multi-vehicle (one student having multiple plates).
 */
export function searchByPlateOrStudent(
  query: string,
  siswaList: Siswa[]
): PlateMatchGroup[] {
  const normQuery = normalizePlate(query);
  const upperQuery = query.trim().toUpperCase();

  if (!normQuery && !upperQuery) {
    return [];
  }

  const plateMap = new Map<string, PlateMatchGroup>();

  for (const siswa of siswaList) {
    const nameMatches =
      upperQuery.length >= 2 &&
      ((siswa.nama && siswa.nama.toUpperCase().includes(upperQuery)) ||
        (siswa.namaWali && siswa.namaWali.toUpperCase().includes(upperQuery)) ||
        (siswa.kelas && siswa.kelas.toUpperCase().includes(upperQuery)) ||
        (siswa.jenjang && siswa.jenjang.toUpperCase().includes(upperQuery)));

    if (siswa.daftarKendaraan.length === 0) {
      if (nameMatches) {
        const key = `NOPLATE_${siswa.id}`;
        plateMap.set(key, {
          normalizedPlate: key,
          platNomor: '',
          jenisWarnaMobil: '',
          siswaList: [siswa],
        });
      }
      continue;
    }

    for (const kendaraan of siswa.daftarKendaraan) {
      const normPlate = normalizePlate(kendaraan.platNomor);
      const plateMatches = normQuery.length > 0 && normPlate.includes(normQuery);
      const carMatches =
        upperQuery.length >= 2 &&
        kendaraan.jenisWarna.toUpperCase().includes(upperQuery);

      if (plateMatches || nameMatches || carMatches) {
        const groupKey = normPlate || `NOPLATE_${siswa.id}_${kendaraan.id}`;
        const existing = plateMap.get(groupKey);
        if (existing) {
          if (!existing.siswaList.some((s) => s.id === siswa.id)) {
            existing.siswaList.push(siswa);
          }
        } else {
          plateMap.set(groupKey, {
            normalizedPlate: groupKey,
            platNomor: kendaraan.platNomor,
            jenisWarnaMobil: kendaraan.jenisWarna,
            siswaList: [siswa],
          });
        }
      }
    }
  }

  const results = Array.from(plateMap.values());

  // Prioritize exact plate matches, then prefix matches, then student name matches
  results.sort((a, b) => {
    const aExact = normQuery && a.normalizedPlate === normQuery ? 0 : 1;
    const bExact = normQuery && b.normalizedPlate === normQuery ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;

    const aStarts = normQuery && a.normalizedPlate.startsWith(normQuery) ? 0 : 1;
    const bStarts = normQuery && b.normalizedPlate.startsWith(normQuery) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;

    const aLabel = a.platNomor || getStudentDisplayTitle(a.siswaList[0] || {});
    const bLabel = b.platNomor || getStudentDisplayTitle(b.siswaList[0] || {});
    return aLabel.localeCompare(bLabel);
  });

  return results;
}

export function formatTime(isoString?: string, lang: Language = 'id'): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString(lang === 'en' ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatShortTime(isoString?: string, lang: Language = 'id'): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString(lang === 'en' ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateLong(isoString: string, lang: Language = 'id'): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toLocalDateInputValue(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateDurationText(
  startIso: string,
  endIso: string,
  lang: Language = 'id'
): string {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  const minUnit = lang === 'en' ? 'min' : 'mnt';
  const secUnit = lang === 'en' ? 'sec' : 'dtk';
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return `0 ${minUnit}`;
  const totalSec = Math.round((end - start) / 1000);
  if (totalSec < 60) return `${totalSec} ${secUnit}`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return secs > 0 ? `${mins} ${minUnit} ${secs} ${secUnit}` : `${mins} ${minUnit}`;
}

export function buildAnnouncementText(
  items: Array<{ namaSiswa: string; kelas: string; platNomor?: string }>,
  lang: Language = 'id'
): string {
  const gradeWord = lang === 'en' ? 'grade' : 'kelas';
  return items
    .map((item) => {
      const name = item.namaSiswa.trim() || item.platNomor?.trim() || '';
      if (!name) return '';
      return item.kelas.trim()
        ? `${name}, ${gradeWord} ${item.kelas},`
        : `${name},`;
    })
    .filter(Boolean)
    .join(' ');
}

function playAttentionChime(): Promise<void> {
  return new Promise((resolve) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        resolve();
        return;
      }
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playNote = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      playNote(587.33, now, 0.18); // D5
      playNote(880.0, now + 0.16, 0.28); // A5

      window.setTimeout(() => {
        ctx.close().catch(() => {});
        resolve();
      }, 380);
    } catch {
      resolve();
    }
  });
}

export async function speakAnnouncement(
  items: Array<{ namaSiswa: string; kelas: string; platNomor?: string }>,
  options?: {
    lang?: Language;
    withChime?: boolean;
    onStart?: (spokenText: string) => void;
    onEnd?: () => void;
  }
): Promise<{ supported: boolean; text: string }> {
  const lang = options?.lang ?? 'id';
  const text = buildAnnouncementText(items, lang);
  if (!text) {
    return { supported: false, text: '' };
  }

  if (options?.withChime !== false) {
    await playAttentionChime();
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return { supported: false, text };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'id-ID';
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = lang === 'en' ? 'en' : 'id';
    const preferredExact = lang === 'en' ? 'en-us' : 'id-id';
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === preferredExact) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => options?.onStart?.(text);
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();

    options?.onStart?.(text);
    window.speechSynthesis.speak(utterance);
    return { supported: true, text };
  } catch {
    options?.onEnd?.();
    return { supported: false, text };
  }
}

export function formatWhatsAppUrl(
  phone: string,
  studentNames: string,
  lang: Language = 'id'
): string {
  const digits = phone.replace(/\D/g, '');
  const intl = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  const rawMsg =
    lang === 'en'
      ? `Hello Parent/Guardian, pickup information for ${studentNames} at the school gate.`
      : `Halo Bapak/Ibu, informasi penjemputan ananda ${studentNames} di gerbang sekolah.`;
  const msg = encodeURIComponent(rawMsg);
  return `https://wa.me/${intl}?text=${msg}`;
}

export function buildWhatsAppGroupMessage(params: {
  students: Array<{ namaSiswa: string; kelas: string; jenjang?: string }>;
  platNomor: string;
  jenisWarnaMobil: string;
  namaWali: string;
  waktuDipanggil?: string;
  groupName?: string;
  includeVehicleInfo?: boolean;
  lang?: Language;
}): string {
  const {
    students,
    platNomor,
    jenisWarnaMobil,
    includeVehicleInfo = false,
    lang = 'id',
  } = params;

  const gradeTag = lang === 'en' ? 'GRADE' : 'KELAS';
  const siswaLines = students
    .map((s) => {
      const namePart = s.namaSiswa.trim() || platNomor.trim() || (lang === 'en' ? 'Student' : 'Siswa');
      const levelPart = s.jenjang?.trim() ? `[${s.jenjang.trim()}] ` : '';
      return s.kelas.trim()
        ? `${levelPart}${namePart} ${gradeTag} ${s.kelas}`
        : `${levelPart}${namePart}`.trim();
    })
    .join('\n');

  if (!includeVehicleInfo) {
    return siswaLines;
  }

  const vehParts = [platNomor, jenisWarnaMobil].filter((p) => p && p.trim());
  if (vehParts.length === 0) {
    return siswaLines;
  }

  return `${siswaLines} (${vehParts.join(' · ')})`;
}

/**
 * Opens WhatsApp / WhatsApp Web with prefilled message so user selects target WhatsApp Group and sends.
 */
export function buildWhatsAppShareUrl(message: string): string {
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
}

/**
 * Validates that an invite link is a safe https://chat.whatsapp.com or https://wa.me URL.
 */
export function sanitizeWhatsAppGroupUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'chat.whatsapp.com' ||
        parsed.hostname === 'wa.me' ||
        parsed.hostname === 'api.whatsapp.com')
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
