import { useEffect, useState } from 'react';

export type AppLanguage = 'id' | 'en';

interface AccessibilityToolbarProps {
  lang: AppLanguage;
  onChangeLang: (next: AppLanguage) => void;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const FONT_SCALES = [
  { label: '100%', value: 100 },
  { label: '112%', value: 112 },
  { label: '124%', value: 124 },
] as const;

const AUDIO_SUMMARY_ID =
  'Selamat datang di layanan Advokasi Transpuan dan Kelompok Tertindas. Anda berhak atas bantuan hukum gratis, konseling psikologis rahasia, dan rujukan rumah aman tanpa diskriminasi. Untuk keadaan darurat atau konsultasi cepat, hubungi Hotline dan WhatsApp 24 jam di 0821 3719 2562, atau tekan tombol Keluar Cepat merah di pojok kanan bawah kapan saja.';

const AUDIO_SUMMARY_EN =
  'Welcome to Transpuan and Marginalized Rights Advocacy Indonesia. Free legal aid, confidential trauma-informed counseling, and emergency safe-shelter referrals are available nationwide without discrimination. For 24-hour urgent assistance or WhatsApp hotline support, contact 0821 3719 2562, or press the red Quick Exit button at the bottom right anytime.';

export function AccessibilityToolbar({
  lang,
  onChangeLang,
  open,
  onToggle,
  onClose,
}: AccessibilityToolbarProps) {
  const [fontScale, setFontScale] = useState<number>(100);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [speechSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  useEffect(() => {
    document.documentElement.style.fontSize =
      fontScale === 100 ? '' : `${fontScale}%`;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [fontScale]);

  useEffect(() => {
    document.body.classList.toggle('a11y-high-contrast', highContrast);
    return () => {
      document.body.classList.remove('a11y-high-contrast');
    };
  }, [highContrast]);

  useEffect(() => {
    document.body.classList.toggle('a11y-reduce-motion', reduceMotion);
    return () => {
      document.body.classList.remove('a11y-reduce-motion');
    };
  }, [reduceMotion]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleSpeech = () => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      lang === 'en' ? AUDIO_SUMMARY_EN : AUDIO_SUMMARY_ID
    );
    utterance.lang = lang === 'en' ? 'en-US' : 'id-ID';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  };

  const handleReset = () => {
    setFontScale(100);
    setHighContrast(false);
    setReduceMotion(false);
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Pengaturan aksesibilitas, pembaca suara, dan bahasa"
        data-testid="a11y-toolbar-trigger"
        className="liquid-btn-clear inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-bold tracking-[0.03em] text-[#141414] sm:min-h-[42px] sm:px-3.5"
      >
        <span className="relative z-10 text-[#6b2ea8]">Aa</span>
        <span aria-hidden="true" className="relative z-10 opacity-45">
          ·
        </span>
        <span className="relative z-10 uppercase">{lang}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Panel aksesibilitas dan bahasa"
          data-testid="a11y-toolbar-panel"
          className="liquid-modal absolute right-0 top-[calc(100%+10px)] z-50 w-[min(316px,calc(100vw-2rem))] rounded-2xl p-4 text-[#141414]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#e4d5f0] pb-2.5">
            <span className="font-mono-label text-[11px] font-bold uppercase tracking-[0.06em] text-[#7a3fb8]">
              {lang === 'en' ? 'Accessibility & Language' : 'Aksesibilitas & Bahasa'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel aksesibilitas"
              className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-[#d6c2e8] bg-white/80 text-xs font-bold text-[#3a2055] hover:bg-white"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 space-y-3.5 text-xs">
            {/* Language Switcher */}
            <div>
              <span className="block font-semibold text-[#3d3444]">
                {lang === 'en' ? 'Language / Bahasa' : 'Bahasa Tampilan'}
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeLang('id')}
                  aria-pressed={lang === 'id'}
                  className={`min-h-[36px] cursor-pointer rounded-xl border px-3 font-bold transition ${
                    lang === 'id'
                      ? 'border-[#7a3fb8] bg-[#ead6f8] text-[#4a1d7c]'
                      : 'border-[#dfd2ea] bg-white/75 text-[#3d3444] hover:bg-white'
                  }`}
                >
                  Bahasa Indonesia
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`min-h-[36px] cursor-pointer rounded-xl border px-3 font-bold transition ${
                    lang === 'en'
                      ? 'border-[#7a3fb8] bg-[#ead6f8] text-[#4a1d7c]'
                      : 'border-[#dfd2ea] bg-white/75 text-[#3d3444] hover:bg-white'
                  }`}
                >
                  English Guide
                </button>
              </div>
            </div>

            {/* Text Size */}
            <div>
              <span className="block font-semibold text-[#3d3444]">
                {lang === 'en' ? 'Text Size' : 'Ukuran Teks'}
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {FONT_SCALES.map((scale) => (
                  <button
                    key={scale.value}
                    type="button"
                    onClick={() => setFontScale(scale.value)}
                    aria-pressed={fontScale === scale.value}
                    className={`min-h-[36px] cursor-pointer rounded-xl border px-2 font-bold tabular-nums transition ${
                      fontScale === scale.value
                        ? 'border-[#7a3fb8] bg-[#ead6f8] text-[#4a1d7c]'
                        : 'border-[#dfd2ea] bg-white/75 text-[#3d3444] hover:bg-white'
                    }`}
                  >
                    {scale.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contrast & Motion Toggles */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setHighContrast((prev) => !prev)}
                aria-pressed={highContrast}
                className={`min-h-[38px] cursor-pointer rounded-xl border px-2.5 font-bold transition ${
                  highContrast
                    ? 'border-[#141414] bg-[#141414] text-white'
                    : 'border-[#dfd2ea] bg-white/75 text-[#141414] hover:bg-white'
                }`}
              >
                {lang === 'en' ? 'High Contrast' : 'Kontras Tinggi'}
              </button>
              <button
                type="button"
                onClick={() => setReduceMotion((prev) => !prev)}
                aria-pressed={reduceMotion}
                className={`min-h-[38px] cursor-pointer rounded-xl border px-2.5 font-bold transition ${
                  reduceMotion
                    ? 'border-[#7a3fb8] bg-[#ead6f8] text-[#4a1d7c]'
                    : 'border-[#dfd2ea] bg-white/75 text-[#141414] hover:bg-white'
                }`}
              >
                {lang === 'en' ? 'Reduce Motion' : 'Kurangi Gerak'}
              </button>
            </div>

            {/* Audio Reader */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              disabled={!speechSupported}
              className={`flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                speaking
                  ? 'border-[#b4232a] bg-[#b4232a] text-white'
                  : 'border-[#8440c6]/40 bg-[#f3e6fc] text-[#4a1d7c] hover:bg-[#ead6f8]'
              }`}
            >
              <span>
                {speaking
                  ? lang === 'en'
                    ? 'Stop Audio Reader'
                    : 'Hentikan Pembaca Suara'
                  : lang === 'en'
                  ? 'Listen to Rights & Hotline Guide'
                  : 'Bacakan Ringkasan Hak & Layanan'}
              </span>
            </button>

            {(fontScale !== 100 || highContrast || reduceMotion) && (
              <button
                type="button"
                onClick={handleReset}
                className="w-full cursor-pointer border-0 bg-transparent py-1 text-center text-[11.5px] font-semibold text-[#6b2ea8] underline"
              >
                {lang === 'en' ? 'Reset display settings' : 'Kembalikan tampilan standar'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
