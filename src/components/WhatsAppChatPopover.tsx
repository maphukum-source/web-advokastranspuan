import React, { useEffect, useState } from 'react';
import {
  HOTLINE_DISPLAY,
  HOTLINE_TEL_HREF,
  WHATSAPP_QUICK_TOPICS,
  buildWhatsAppChatUrl,
  buildWhatsAppCopyText,
} from '../utils/whatsapp';

interface WhatsAppChatPopoverProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function WhatsAppChatPopover({
  open,
  onToggle,
  onClose,
}: WhatsAppChatPopoverProps) {
  const [alias, setAlias] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const waHref = buildWhatsAppChatUrl(message, alias);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppCopyText(message, alias));
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  return (
    <>
      {/* Liquid Glass WhatsApp Quick-Chat Box directly above the 3D WhatsApp orb */}
      {open && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-labelledby="wa-quickchat-title"
          className="fixed bottom-[68px] left-3 z-50 flex max-h-[min(640px,calc(100vh-120px))] w-[calc(100vw-1.5rem)] max-w-[376px] flex-col overflow-hidden rounded-2xl border border-[#c8ffdc]/70 bg-gradient-to-br from-white/78 via-[#f3fff7]/68 to-[#e6f9ed]/76 text-[#141414] shadow-[0_28px_72px_-16px_rgba(8,66,30,0.44),inset_0_1.5px_1px_rgba(255,255,255,0.92)] backdrop-blur-2xl backdrop-saturate-[1.9] sm:bottom-[154px] sm:left-5 sm:max-h-[min(640px,calc(100vh-150px))] sm:w-[calc(100vw-2rem)]"
        >
          {/* Emerald translucent glass header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/45 bg-gradient-to-r from-[#128c45]/88 via-[#1aa352]/82 to-[#0f7439]/88 px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.38)]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/45 bg-white/18 shadow-inner">
                <svg
                  className="h-5 w-5 fill-current text-white"
                  viewBox="0 0 32 32"
                  aria-hidden="true"
                >
                  <path d="M16.01 3C8.84 3 3 8.83 3 16c0 2.3.6 4.55 1.74 6.53L3 29l6.65-1.74A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3Zm0 23.62c-1.97 0-3.9-.53-5.59-1.53l-.4-.24-3.95 1.03 1.06-3.85-.26-.41A10.59 10.59 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62S26.62 10.14 26.62 16 21.86 26.62 16.01 26.62Zm5.83-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
                </svg>
              </span>
              <div className="min-w-0">
                <h2
                  id="wa-quickchat-title"
                  className="m-0 truncate text-[15px] font-bold leading-tight text-white"
                >
                  WhatsApp Hotline 24 Jam
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#dcffe8]">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-[#6dff9f] shadow-[0_0_8px_#6dff9f]"
                    aria-hidden="true"
                  />
                  <span className="font-mono-label text-[12px] font-bold text-white">
                    {HOTLINE_DISPLAY}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup kotak chat WhatsApp"
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border border-white/35 bg-white/15 text-sm font-bold text-white transition hover:bg-white/25"
            >
              ✕
            </button>
          </div>

          {/* Scrollable quick-compose body */}
          <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
            {/* Incoming greeting bubble */}
            <div className="rounded-2xl rounded-tl-sm border border-white/80 bg-white/75 px-3 py-2 text-[13px] leading-[1.45] text-[#222026] shadow-sm">
              <p className="m-0">
                Tulis pesanmu atau pilih topik cepat di bawah. Klik{' '}
                <strong>Kirim ke WhatsApp</strong> untuk langsung terhubung ke{' '}
                <strong className="font-mono-label text-[#0f7439]">
                  {HOTLINE_DISPLAY}
                </strong>{' '}
                di WhatsApp / WhatsApp Web.
              </p>
            </div>

            {/* Quick topic chips */}
            <div>
              <span className="font-mono-label block text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#176e3a]">
                Pilih pesan cepat:
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {WHATSAPP_QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setMessage(topic.message)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-semibold transition ${
                      topic.urgent
                        ? 'border-[#d93848]/40 bg-[#fff0f2]/85 text-[#a11824] hover:bg-[#ffe1e5]'
                        : 'border-[#168f46]/30 bg-white/75 text-[#14532d] hover:bg-[#e5faec]'
                    }`}
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional alias + custom message */}
            <div className="space-y-2">
              <label className="block">
                <span className="text-[11.5px] font-semibold text-[#2d3831]">
                  Nama / samaran (opsional)
                </span>
                <input
                  type="text"
                  value={alias}
                  onChange={(ev) => setAlias(ev.target.value)}
                  placeholder="Boleh dikosongkan"
                  className="mt-1 w-full rounded-xl border border-white/80 bg-white/75 px-3 py-1.5 text-[13.5px] text-[#141414] placeholder:text-[#6d7670] focus:border-[#168f46] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#25d366]/25"
                />
              </label>

              <label className="block">
                <span className="text-[11.5px] font-semibold text-[#2d3831]">
                  Pesan langsung ke WhatsApp
                </span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(ev) => setMessage(ev.target.value)}
                  placeholder="Tulis kebutuhan bantuan, cerita singkat, atau pertanyaan Anda..."
                  className="mt-1 w-full resize-none rounded-xl border border-white/80 bg-white/75 px-3 py-2 text-[13.5px] leading-snug text-[#141414] placeholder:text-[#6d7670] focus:border-[#168f46] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#25d366]/25"
                />
              </label>
            </div>
          </div>

          {/* Direct send footer */}
          <div className="space-y-2 border-t border-white/70 bg-white/55 px-4 py-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#b8ffd0]/75 bg-gradient-to-b from-[#28d168] via-[#1ca850] to-[#12843d] px-4 text-sm font-bold text-white no-underline shadow-[0_10px_24px_-8px_rgba(16,132,61,0.58),inset_0_1.5px_1px_rgba(255,255,255,0.55)] transition hover:brightness-105 active:translate-y-[1px]"
            >
              <span>Kirim ke WhatsApp</span>
              <svg className="h-4 w-4 shrink-0" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </a>

            <div className="flex items-center justify-between gap-2">
              <a
                href={HOTLINE_TEL_HREF}
                className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#168f46]/30 bg-white/75 px-3 text-[12px] font-semibold text-[#14532d] no-underline transition hover:bg-white"
              >
                Telepon Hotline
              </a>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center rounded-full border border-[#168f46]/30 bg-white/75 px-3 text-[12px] font-semibold text-[#14532d] transition hover:bg-white"
              >
                {copied ? 'Nomor & pesan disalin' : 'Salin nomor & pesan'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Floating Round 3D Translucent Emerald WhatsApp Orb (aligned beside Konsultasi on mobile, above on desktop) */}
      <div className="group fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-40 flex items-center gap-2.5 sm:bottom-[86px] sm:left-5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label="Buka chat cepat WhatsApp Hotline 0821-3719-2562"
          title="Chat WhatsApp · 0821-3719-2562"
          className="btn-3d-glass-wa inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-white sm:h-[56px] sm:w-[56px]"
        >
          <svg
            className="relative z-10 h-5 w-5 fill-current drop-shadow-[0_1.5px_3px_rgba(4,56,22,0.65)] sm:h-7 sm:w-7"
            viewBox="0 0 32 32"
            aria-hidden="true"
          >
            <path d="M16.01 3C8.84 3 3 8.83 3 16c0 2.3.6 4.55 1.74 6.53L3 29l6.65-1.74A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3Zm0 23.62c-1.97 0-3.9-.53-5.59-1.53l-.4-.24-3.95 1.03 1.06-3.85-.26-.41A10.59 10.59 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62S26.62 10.14 26.62 16 21.86 26.62 16.01 26.62Zm5.83-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
          </svg>
        </button>
        {!open && (
          <span
            aria-hidden="true"
            className="liquid-glass pointer-events-none hidden translate-x-[-6px] whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-[#141414] opacity-0 transition duration-200 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block"
          >
            Chat WhatsApp · {HOTLINE_DISPLAY}
          </span>
        )}
      </div>
    </>
  );
}
