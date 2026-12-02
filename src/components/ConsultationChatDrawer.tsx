import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  QUICK_CONSULT_PROMPTS,
  detectUrgentSafetyKeywords,
  parseInlineBold,
  type ChatMessage,
} from '../utils/consultation';
import { buildChatHandoffSummary } from '../utils/toolkit';

interface ConsultationChatDrawerProps {
  open: boolean;
  messages: ChatMessage[];
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onClose: () => void;
  onJumpToHelpForm: (summaryText?: string) => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Halo, selamat datang di ruang **Konsultasi Daring**. Anda boleh bertanya seputar layanan situs ini, hak hukum, langkah aman menyimpan bukti, konseling, maupun pencegahan dan penanganan kekerasan. Percakapan ini tidak disimpan di pelacak atau cookie.',
};

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[14.5px] leading-[1.58]">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        const bulletMatch = trimmed.match(/^[-•*]\s+(.*)$/);
        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);

        if (bulletMatch) {
          const segments = parseInlineBold(bulletMatch[1]);
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7a3fb8]"
                aria-hidden="true"
              />
              <span>
                {segments.map((seg, sIdx) =>
                  seg.bold ? (
                    <strong key={sIdx} className="font-semibold text-[#141414]">
                      {seg.text}
                    </strong>
                  ) : (
                    <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                  )
                )}
              </span>
            </div>
          );
        }

        if (numberedMatch) {
          const segments = parseInlineBold(numberedMatch[2]);
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="shrink-0 font-semibold text-[#7a3fb8]">
                {numberedMatch[1]}
              </span>
              <span>
                {segments.map((seg, sIdx) =>
                  seg.bold ? (
                    <strong key={sIdx} className="font-semibold text-[#141414]">
                      {seg.text}
                    </strong>
                  ) : (
                    <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                  )
                )}
              </span>
            </div>
          );
        }

        const segments = parseInlineBold(trimmed);
        return (
          <p key={idx} className="m-0">
            {segments.map((seg, sIdx) =>
              seg.bold ? (
                <strong key={sIdx} className="font-semibold text-[#141414]">
                  {seg.text}
                </strong>
              ) : (
                <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function ConsultationChatDrawer({
  open,
  messages,
  pendingPrompt,
  onConsumePendingPrompt,
  onMessagesChange,
  onClose,
  onJumpToHelpForm,
}: ConsultationChatDrawerProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showUrgentBanner, setShowUrgentBanner] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || loading) return;

      setErrorMsg(null);
      setInput('');

      const urgentLocal = detectUrgentSafetyKeywords(trimmed);
      if (urgentLocal) {
        setShowUrgentBanner(true);
      }

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        isUrgent: urgentLocal,
      };

      const assistantId = `a-${Date.now() + 1}`;
      const historyPayload = messagesRef.current.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      onMessagesChange((prev) => [
        ...prev,
        userMsg,
        { id: assistantId, role: 'assistant', text: '' },
      ]);

      setLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;

    try {
      const response = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.includes('text/event-stream')) {
        let errText =
          'Maaf, layanan konsultasi sedang mengalami gangguan. Silakan coba lagi.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errText = errJson.error;
        } catch {
          // Use fallback error message
        }
        onMessagesChange((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg(errText);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        onMessagesChange((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg('Koneksi aliran jawaban terputus. Silakan coba lagi.');
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let receivedError: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const dataLine = rawEvent
            .split('\n')
            .find((line) => line.startsWith('data: '));
          if (!dataLine) continue;

          try {
            const payload = JSON.parse(dataLine.slice(6)) as {
              type: string;
              text?: string;
              error?: string;
              isUrgent?: boolean;
            };

            if (payload.type === 'meta' && payload.isUrgent) {
              setShowUrgentBanner(true);
            } else if (payload.type === 'chunk' && payload.text) {
              accumulated += payload.text;
              const snapshot = accumulated;
              onMessagesChange((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: snapshot } : m
                )
              );
            } else if (payload.type === 'error' && payload.error) {
              receivedError = payload.error;
            }
          } catch {
            // Ignore partial/malformed SSE chunk
          }
        }
      }

      if (receivedError) {
        if (!accumulated) {
          onMessagesChange((prev) => prev.filter((m) => m.id !== assistantId));
        }
        setErrorMsg(receivedError);
      } else if (!accumulated.trim()) {
        onMessagesChange((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg(
          'Belum ada jawaban yang diterima. Silakan coba kirim ulang pertanyaan Anda.'
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      onMessagesChange((prev) => prev.filter((m) => m.id !== assistantId));
      setErrorMsg(
        'Koneksi ke server konsultasi terputus. Periksa jaringan Anda atau gunakan formulir Ajukan Bantuan.'
      );
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  },
    [loading, onMessagesChange]
  );

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    if (open && pendingPrompt && !loading) {
      const promptToRun = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(promptToRun);
    }
  }, [open, pendingPrompt, loading, onConsumePendingPrompt, sendMessage]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, showUrgentBanner]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!open) return null;

  const displayedMessages =
    messages.length > 0 ? [WELCOME_MESSAGE, ...messages] : [WELCOME_MESSAGE];
  const hasUserMessages = messages.some((m) => m.role === 'user');

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      void sendMessage(input);
    }
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    setLoading(false);
    setErrorMsg(null);
    setShowUrgentBanner(false);
    onMessagesChange([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-[#14101a]/15 p-0 sm:px-4 sm:pb-[74px] sm:pt-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-chat-title"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="flex h-[90dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/65 bg-gradient-to-b from-white/46 via-[#fdf8fc]/36 to-[#f2e6fb]/44 shadow-[0_28px_70px_-14px_rgba(20,10,40,0.38),inset_0_1.5px_1px_rgba(255,255,255,0.7)] backdrop-blur-xl backdrop-saturate-[1.7] sm:h-[min(650px,calc(100dvh-96px))] sm:max-w-[468px] sm:rounded-2xl">
        {/* Top smoked-black glass editorial header */}
        <div className="relative flex items-center justify-between gap-2.5 overflow-hidden border-b border-white/25 bg-gradient-to-b from-[#1f1828]/68 via-[#140f1b]/58 to-[#0e0a14]/66 px-4 py-3.5 text-white backdrop-blur-md sm:px-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/14 to-transparent"
          />
          <div className="relative z-10 flex min-w-0 items-center gap-2.5">
            <svg
              className="h-8 w-8 shrink-0 text-[#d8b4f8] drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
              aria-hidden="true"
            >
              <use href="#scale" />
            </svg>
            <div className="min-w-0">
              <div className="font-mono-label truncate text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#e1bdfb]">
                Konsultasi Daring
              </div>
              <h2
                id="consult-chat-title"
                className="font-display m-0 mt-0.5 truncate text-[21px] leading-none tracking-[0.02em] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.45)] sm:text-[22px]"
              >
                Tanya Pendampingan &amp; Hak
              </h2>
            </div>
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                title="Hapus riwayat percakapan demi privasi"
                className="min-h-[36px] cursor-pointer rounded-md border border-white/30 bg-white/14 px-2.5 text-xs font-medium text-white/95 backdrop-blur-sm transition hover:bg-white/24"
              >
                Bersihkan
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup kotak chat konsultasi daring"
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-md border border-white/30 bg-white/14 text-base text-white backdrop-blur-sm transition hover:bg-white/24"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Calm frosted-lavender privacy & scope bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/45 bg-[#f2e4fc]/45 px-4 py-2 text-[12px] font-medium text-[#2d2334] backdrop-blur-sm">
          <span>Rahasia · Tanpa pelacak · Panduan awal non-pengadilan</span>
          <button
            type="button"
            onClick={() => {
              const summary = hasUserMessages
                ? buildChatHandoffSummary(messages)
                : undefined;
              onJumpToHelpForm(summary);
            }}
            className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#6428a3] underline-offset-2 hover:underline"
          >
            {hasUserMessages
              ? 'Pindahkan ke Formulir ↗'
              : 'Formulir Bantuan ↗'}
          </button>
        </div>

        {/* Conditional acute-danger safety banner */}
        {showUrgentBanner && (
          <div
            role="alert"
            className="border-b border-[#b4232a]/35 bg-[#fdf0f1]/72 px-4 py-3 text-[13px] leading-snug text-[#8a1a20] backdrop-blur-md"
          >
            <div className="font-bold">
              Jika Anda sedang dalam bahaya sekarang:
            </div>
            <p className="mb-2 mt-1">
              Segera pindah ke tempat aman dan hubungi darurat nasional{' '}
              <strong className="font-mono-label">112</strong> atau hotline &amp;
              WhatsApp 24 jam{' '}
              <strong className="font-mono-label">0821-3719-2562</strong>.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="tel:112"
                className="inline-flex min-h-[32px] items-center rounded bg-[#b4232a]/85 px-3 text-xs font-bold text-white no-underline backdrop-blur-sm hover:brightness-110"
              >
                Hubungi 112
              </a>
              <a
                href="https://wa.me/6282137192562"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[32px] items-center rounded bg-[#168f46]/90 px-3 text-xs font-bold text-white no-underline backdrop-blur-sm hover:brightness-110"
              >
                WhatsApp Hotline
              </a>
              <button
                type="button"
                onClick={() => {
                  const summary = hasUserMessages
                    ? buildChatHandoffSummary(messages)
                    : undefined;
                  onJumpToHelpForm(summary);
                }}
                className="inline-flex min-h-[32px] cursor-pointer items-center rounded border border-[#b4232a]/40 bg-white/75 px-3 text-xs font-semibold text-[#8a1a20] hover:bg-[#fce4e4]"
              >
                Isi Formulir Darurat
              </button>
            </div>
          </div>
        )}

        {/* Chat message thread */}
        <div
          className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          aria-live="polite"
        >
          {displayedMessages.map((msg) => {
            const isUser = msg.role === 'user';
            const isStreamingPlaceholder =
              !isUser && loading && msg.text === '';

            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 backdrop-blur-md ${
                    isUser
                      ? 'rounded-br-sm border border-white/35 bg-[#8440c6]/72 text-white shadow-[0_8px_20px_-8px_rgba(80,25,135,0.42),inset_0_1px_0_rgba(255,255,255,0.3)]'
                      : 'rounded-bl-sm border border-white/75 bg-white/60 text-[#141414] shadow-[0_8px_20px_-10px_rgba(30,15,50,0.22),inset_0_1px_0_rgba(255,255,255,0.75)]'
                  }`}
                >
                  {isUser ? (
                    <p className="m-0 whitespace-pre-wrap text-[14.5px] leading-[1.55]">
                      {msg.text}
                    </p>
                  ) : isStreamingPlaceholder ? (
                    <div className="flex items-center gap-2 py-1 text-sm text-[#3d3345]">
                      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#8440c6]" />
                      <span>Menyusun jawaban…</span>
                    </div>
                  ) : (
                    <FormattedMessage text={msg.text} />
                  )}
                </div>
              </div>
            );
          })}

          {/* Starter question chips before first user message */}
          {messages.length === 0 && !loading && (
            <div className="pt-1">
              <div className="font-mono-label mb-2 text-[11px] font-bold uppercase tracking-[0.05em] text-[#2c2135]">
                Contoh pertanyaan cepat
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_CONSULT_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="cursor-pointer rounded-lg border border-white/75 bg-white/54 px-3 py-2 text-left text-[13px] font-medium leading-snug text-[#1f1726] shadow-[0_4px_12px_-6px_rgba(30,15,50,0.18),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-md transition hover:border-[#8440c6]/60 hover:bg-white/78"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-[#b4232a]/35 bg-[#fdf2f2]/75 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#8a1a20] backdrop-blur-md"
            >
              {errorMsg}
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Frosted glass message composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-white/55 bg-white/40 p-3.5 backdrop-blur-md"
        >
          <div className="flex items-end gap-2">
            <label htmlFor="consult-input" className="sr-only">
              Tulis pertanyaan konsultasi daring Anda
            </label>
            <textarea
              id="consult-input"
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(ev) => setInput(ev.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              maxLength={2000}
              placeholder="Tulis pertanyaan tentang layanan, hak hukum, atau pencegahan kekerasan…"
              className="max-h-[120px] min-h-[48px] flex-1 resize-none rounded-lg border-[1.5px] border-white/75 bg-white/56 px-3 py-2.5 text-[14.5px] leading-snug text-[#141414] placeholder:text-[#3b3242]/75 shadow-[inset_0_1px_2px_rgba(20,10,36,0.06)] backdrop-blur-sm focus:border-[#7a3fb8] focus:bg-white/82 focus:outline-none disabled:opacity-65"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="font-display inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/50 bg-[#b97ee8]/82 px-4 text-[16px] tracking-[0.03em] text-[#141414] shadow-[0_6px_16px_-6px_rgba(122,63,184,0.42),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-sm transition hover:bg-[#b97ee8]/95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Kirim</span>
              <svg className="h-4 w-4" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </button>
          </div>
          <p className="mb-0 mt-1.5 text-[11.5px] font-medium text-[#2d2334]/85">
            Tekan Enter untuk mengirim · Shift+Enter untuk baris baru · Esc 2×
            untuk Keluar cepat.
          </p>
        </form>
      </div>
    </div>
  );
}
