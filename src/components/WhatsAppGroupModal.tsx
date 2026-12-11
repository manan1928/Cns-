import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Server,
  X,
} from 'lucide-react';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { WhatsAppGroupSettings, WhatsAppServerStatus } from '../types/pickup';
import {
  buildWhatsAppGroupMessage,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
  sanitizeWhatsAppGroupUrl,
} from '../utils/plateUtils';

interface WhatsAppGroupModalProps {
  lang: Language;
  open: boolean;
  settings: WhatsAppGroupSettings;
  serverStatus: WhatsAppServerStatus;
  onSave: (next: WhatsAppGroupSettings) => void;
  onClose: () => void;
}

export const WhatsAppGroupModal: React.FC<WhatsAppGroupModalProps> = ({
  lang,
  open,
  settings,
  serverStatus,
  onSave,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const [groupName, setGroupName] = useState(settings.groupName);
  const [groupInviteLink, setGroupInviteLink] = useState(settings.groupInviteLink);
  const [autoCopyOnCall, setAutoCopyOnCall] = useState(settings.autoCopyOnCall);
  const [includeVehicleInfo, setIncludeVehicleInfo] = useState(
    settings.includeVehicleInfo
  );
  const [linkError, setLinkError] = useState('');
  const [copiedPreview, setCopiedPreview] = useState(false);

  useEffect(() => {
    if (open) {
      setGroupName(settings.groupName);
      setGroupInviteLink(settings.groupInviteLink);
      setAutoCopyOnCall(settings.autoCopyOnCall);
      setIncludeVehicleInfo(settings.includeVehicleInfo);
      setLinkError('');
      setCopiedPreview(false);
    }
  }, [open, settings]);

  if (!open) return null;

  const sampleMessage = buildWhatsAppGroupMessage({
    students: [{ namaSiswa: 'SISKA', kelas: '1' }],
    platNomor: 'BE 1234 YH',
    jenisWarnaMobil: 'Toyota Avanza Silver',
    namaWali: 'Budi Santoso',
    includeVehicleInfo,
    lang,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLink = groupInviteLink.trim();
    if (trimmedLink && !sanitizeWhatsAppGroupUrl(trimmedLink)) {
      setLinkError(t.waModal.invalidLinkError);
      return;
    }

    onSave({
      groupName: groupName.trim(),
      groupInviteLink: trimmedLink,
      autoCopyOnCall,
      includeVehicleInfo,
    });
    onClose();
  };

  const handleCopyPreview = async () => {
    const ok = await copyTextToClipboard(sampleMessage);
    if (ok) {
      setCopiedPreview(true);
      window.setTimeout(() => setCopiedPreview(false), 2000);
    }
  };

  const safeLink = sanitizeWhatsAppGroupUrl(groupInviteLink);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="wa-modal-title"
                className="font-display text-xl font-extrabold text-[#0B1F3A]"
              >
                {t.waModal.title}
              </h2>
              <p className="text-xs font-medium text-slate-600">
                {t.waModal.subtitle(t.waModal.formatExample)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.waModal.closeAria}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Status Koneksi Otomatis Server */}
          <div
            className={`rounded-xl border p-3.5 text-sm ${
              serverStatus.configured
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-slate-300 bg-slate-50 text-slate-800'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <Server
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  serverStatus.configured ? 'text-emerald-700' : 'text-slate-600'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">
                  {serverStatus.configured
                    ? t.waModal.serverActiveTitle
                    : t.waModal.serverInactiveTitle}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {serverStatus.configured
                    ? t.waModal.serverActiveDesc(serverStatus.groupName)
                    : t.waModal.serverInactiveDesc}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="wa-group-name"
              className="mb-1.5 block text-sm font-bold text-slate-800"
            >
              {t.waModal.labelGroupName}
            </label>
            <input
              id="wa-group-name"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder={t.waModal.placeholderGroupName}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base font-medium text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="wa-group-link"
              className="mb-1.5 block text-sm font-bold text-slate-800"
            >
              {t.waModal.labelGroupLink}
            </label>
            <input
              id="wa-group-link"
              type="url"
              value={groupInviteLink}
              onChange={(e) => {
                setGroupInviteLink(e.target.value);
                setLinkError('');
              }}
              placeholder="https://chat.whatsapp.com/..."
              className="min-h-[48px] w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-sm font-medium text-slate-900 focus:border-[#0B1F3A] focus:outline-none"
            />
            {linkError && (
              <p className="mt-1.5 text-xs font-bold text-red-700">{linkError}</p>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span className="text-sm font-bold text-slate-900">
                {t.waModal.toggleAutoCopy}
              </span>
              <input
                type="checkbox"
                checked={autoCopyOnCall}
                onChange={(e) => setAutoCopyOnCall(e.target.checked)}
                className="h-6 w-6 shrink-0 rounded accent-[#0B1F3A]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-slate-200 pt-3">
              <span className="text-sm font-bold text-slate-900">
                {t.waModal.toggleIncludeVehicle}
              </span>
              <input
                type="checkbox"
                checked={includeVehicleInfo}
                onChange={(e) => setIncludeVehicleInfo(e.target.checked)}
                className="h-6 w-6 shrink-0 rounded accent-[#0B1F3A]"
              />
            </label>
          </div>

          {/* Pratinjau Pesan */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                {t.waModal.previewTitle}
              </span>
              <button
                type="button"
                onClick={handleCopyPreview}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                {copiedPreview ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.copied}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.copy}
                  </>
                )}
              </button>
            </div>
            <p className="whitespace-pre-wrap font-display text-lg font-extrabold text-slate-900">
              {sampleMessage}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={buildWhatsAppShareUrl(sampleMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t.waModal.testSendBtn}
              </a>
              {safeLink && (
                <a
                  href={safeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  {t.waModal.openGroupBtn}
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#0B1F3A] px-6 py-2.5 text-base font-bold text-white hover:bg-[#13325C] whitespace-nowrap"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
