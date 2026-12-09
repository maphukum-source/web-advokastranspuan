/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutAndMosaicSection } from './components/AboutAndMosaicSection';
import {
  AccessibilityToolbar,
  type AppLanguage,
} from './components/AccessibilityToolbar';
import { ActivitiesHubModal } from './components/ActivitiesHubModal';
import { ArticleVideoHubModal } from './components/ArticleVideoHubModal';
import { ConsultationChatDrawer } from './components/ConsultationChatDrawer';
import { ContentModal, type ModalContent } from './components/ContentModal';
import { EducationAndStoriesSection } from './components/EducationAndStoriesSection';
import { HeroSection } from './components/HeroSection';
import { QuickExitCamouflage } from './components/QuickExitCamouflage';
import {
  RecoveryAndHelpSection,
  type FormDraftPrefill,
} from './components/RecoveryAndHelpSection';
import { SafetyToolkitSection } from './components/SafetyToolkitSection';
import { ServicesSection } from './components/ServicesSection';
import { SupportAndTransparencySection } from './components/SupportAndTransparencySection';
import {
  TranspuanArtGalleryModal,
  type GalleryTab,
} from './components/TranspuanArtGalleryModal';
import { LavenderFairyBurstOverlay } from './components/WatercolorEffects';
import { WhatsAppChatPopover } from './components/WhatsAppChatPopover';
import { buildWhatsAppChatUrl } from './utils/whatsapp';
import {
  ACTIVITIES_STORAGE_KEY,
  type ActivityRegistrationRecord,
} from './utils/activities';
import {
  matchHelpTopic,
  shouldTriggerQuickExit,
  type HelpTopic,
} from './utils/advocacy';
import type { ChatMessage } from './utils/consultation';
import {
  AUCTION_STORAGE_KEY,
  type BidRecord,
  type GalleryCategory,
} from './utils/galleryAuction';
import type { ChronologyInput } from './utils/toolkit';

const EMPTY_CHRONOLOGY: ChronologyInput = {
  alias: '',
  tanggalWaktu: '',
  lokasi: '',
  pihakTerkait: '',
  kronologi: '',
  bukti: [],
};

const NAV_LINKS = [
  { href: '#beranda', labelId: 'Beranda', labelEn: 'Home' },
  { href: '#layanan', labelId: 'Layanan', labelEn: 'Services' },
  { href: '#panduan-interaktif', labelId: 'Alat Bantu', labelEn: 'Safety Hub' },
  { href: '#edukasi', labelId: 'Edukasi', labelEn: 'Education' },
  { href: '#dukung', labelId: 'Dukung', labelEn: 'Support' },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState<AppLanguage>('id');
  const [a11yOpen, setA11yOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic>('Pendampingan hukum');
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const [articleVideoOpen, setArticleVideoOpen] = useState(false);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
  const [waChatOpen, setWaChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);
  const [chronology, setChronology] = useState<ChronologyInput>(EMPTY_CHRONOLOGY);
  const [formDraft, setFormDraft] = useState<FormDraftPrefill | null>(null);
  const [galleryState, setGalleryState] = useState<{
    open: boolean;
    initialTab: GalleryTab;
    initialArtworkId?: string;
  }>({
    open: false,
    initialTab: 'lukisan',
  });
  const [auctionBids, setAuctionBids] = useState<Record<string, BidRecord[]>>(() => {
    try {
      const saved = window.localStorage.getItem(AUCTION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, BidRecord[]>;
        }
      }
    } catch {
      // Ignore storage read errors in restricted contexts
    }
    return {};
  });
  const [activityRegistrations, setActivityRegistrations] = useState<
    Record<string, ActivityRegistrationRecord>
  >(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVITIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, ActivityRegistrationRecord>;
        }
      }
    } catch {
      // Ignore storage read errors in restricted contexts
    }
    return {};
  });
  const [exited, setExited] = useState(false);
  const lastEscRef = useRef<number>(0);

  const triggerQuickExit = useCallback(() => {
    document.title = 'Prakiraan cuaca';
    setModalContent(null);
    setArticleVideoOpen(false);
    setActivitiesOpen(false);
    setGalleryState((prev) => ({ ...prev, open: false }));
    setConsultOpen(false);
    setWaChatOpen(false);
    setA11yOpen(false);
    setChatMessages([]);
    setPendingChatPrompt(null);
    setChronology(EMPTY_CHRONOLOGY);
    setFormDraft(null);
    setMenuOpen(false);
    setAuctionBids({});
    setActivityRegistrations({});
    try {
      window.localStorage.removeItem(AUCTION_STORAGE_KEY);
      window.localStorage.removeItem(ACTIVITIES_STORAGE_KEY);
    } catch {
      // Ignore storage clear errors
    }
    setExited(true);
    // Only navigate away when running as a standalone top-level window (never inside an iframe preview).
    try {
      if (window.self === window.top) {
        window.location.replace('https://www.google.com/search?q=cuaca+hari+ini');
      }
    } catch {
      // Running inside cross-origin iframe: keep instant weather camouflage screen visible.
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      const now = Date.now();
      if (shouldTriggerQuickExit(lastEscRef.current, now)) {
        lastEscRef.current = 0;
        triggerQuickExit();
        return;
      }
      lastEscRef.current = now;
      if (consultOpen) {
        setConsultOpen(false);
      } else if (waChatOpen) {
        setWaChatOpen(false);
      } else if (a11yOpen) {
        setA11yOpen(false);
      } else if (activitiesOpen) {
        setActivitiesOpen(false);
      } else if (articleVideoOpen) {
        setArticleVideoOpen(false);
      } else if (galleryState.open) {
        setGalleryState((prev) => ({ ...prev, open: false }));
      } else if (modalContent) {
        setModalContent(null);
      } else if (menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    consultOpen,
    waChatOpen,
    a11yOpen,
    activitiesOpen,
    articleVideoOpen,
    galleryState.open,
    modalContent,
    menuOpen,
    triggerQuickExit,
  ]);

  const handleSelectTopic = useCallback((rawTopic: string) => {
    setSelectedTopic(matchHelpTopic(rawTopic));
  }, []);

  const handleOpenConsult = useCallback(() => {
    setModalContent(null);
    setArticleVideoOpen(false);
    setActivitiesOpen(false);
    setWaChatOpen(false);
    setMenuOpen(false);
    setConsultOpen(true);
  }, []);

  const handleAskInChat = useCallback((prompt: string) => {
    setModalContent(null);
    setArticleVideoOpen(false);
    setActivitiesOpen(false);
    setWaChatOpen(false);
    setMenuOpen(false);
    setPendingChatPrompt(prompt);
    setConsultOpen(true);
  }, []);

  const handleOpenActivities = useCallback(() => {
    setModalContent(null);
    setArticleVideoOpen(false);
    setConsultOpen(false);
    setGalleryState((prev) => ({ ...prev, open: false }));
    setMenuOpen(false);
    setActivitiesOpen(true);
  }, []);

  const handleJumpToHelpWithDraft = useCallback(
    (topic: HelpTopic, draftText?: string) => {
      setConsultOpen(false);
      setArticleVideoOpen(false);
      setActivitiesOpen(false);
      setSelectedTopic(topic);
      if (draftText && draftText.trim()) {
        setFormDraft({ text: draftText, nonce: Date.now() });
      }
      const el = document.getElementById('bantuan');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    []
  );

  const handleJumpToHelpFromChat = useCallback(
    (summaryText?: string) => {
      handleJumpToHelpWithDraft('Konsultasi daring', summaryText);
    },
    [handleJumpToHelpWithDraft]
  );

  const handleOpenGallery = useCallback(
    (opts: { tab: GalleryCategory; artworkId?: string }) => {
      setModalContent(null);
      setArticleVideoOpen(false);
      setActivitiesOpen(false);
      setConsultOpen(false);
      setMenuOpen(false);
      setGalleryState({
        open: true,
        initialTab: opts.tab,
        initialArtworkId: opts.artworkId,
      });
    },
    []
  );

  const handlePlaceBid = useCallback((artworkId: string, record: BidRecord) => {
    setAuctionBids((prev) => {
      const next = {
        ...prev,
        [artworkId]: [record, ...(prev[artworkId] ?? [])],
      };
      try {
        window.localStorage.setItem(AUCTION_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const handleConfirmDonationInForm = useCallback(
    (summaryText: string) => {
      setGalleryState((prev) => ({ ...prev, open: false }));
      handleJumpToHelpWithDraft('Edukasi hak & inklusi', summaryText);
    },
    [handleJumpToHelpWithDraft]
  );

  const handleRegisterActivity = useCallback(
    (activityId: string, record: ActivityRegistrationRecord) => {
      setActivityRegistrations((prev) => {
        const next = { ...prev, [activityId]: record };
        try {
          window.localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
    },
    []
  );

  const handleCancelActivityRegistration = useCallback((activityId: string) => {
    setActivityRegistrations((prev) => {
      const next = { ...prev };
      delete next[activityId];
      try {
        window.localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  const handleForwardActivityToHelpForm = useCallback(
    (summaryText: string) => {
      setActivitiesOpen(false);
      handleJumpToHelpWithDraft('Ikut penyuluhan / kelompok dukungan', summaryText);
    },
    [handleJumpToHelpWithDraft]
  );

  if (exited) {
    return <QuickExitCamouflage />;
  }

  return (
    <div className="relative min-h-screen bg-[#fdf8f8] text-[#141414]">
      {/* Subtle watercolor brush backdrop */}
      <div className="bgpaint" aria-hidden="true" />

      {/* Shared SVG filters & iconography */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="wc" x="-10%" y="-60%" width="120%" height="220%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05"
            numOctaves="2"
            seed="4"
          />
          <feDisplacementMap in="SourceGraphic" scale="4" />
        </filter>
        <filter id="paint" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="3"
            seed="7"
            result="n"
          />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
        <symbol id="arr" viewBox="0 0 24 24">
          <path
            d="M7 17 17 7M8 7h9v9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </symbol>
        <symbol id="scale" viewBox="0 0 48 44">
          {/* Protective sanctuary shield / lotus arc */}
          <path
            d="M24 3 C14.5 5.5 7 9.5 6 19.5 C5.4 29 12.6 37.2 24 41.5 C35.4 37.2 42.6 29 42 19.5 C41 9.5 33.5 5.5 24 3 Z"
            fill="currentColor"
            fillOpacity="0.1"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle inner lotus-embrace petals cradling the base */}
          <path
            d="M14.5 33.5 Q24 37.5 33.5 33.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Balanced justice scale with delicate heart crest */}
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M24 12.5 v20.5 M18 33 h12 M13 16.5 h22" />
            <path
              d="M24 12.4 C22.3 10.6 20.6 9.3 21.4 8.2 C22.1 7.2 23.4 7.7 24 8.7 C24.6 7.7 25.9 7.2 26.6 8.2 C27.4 9.3 25.7 10.6 24 12.4 Z"
              fill="currentColor"
              stroke="none"
            />
            <path d="M13 16.5 L9.5 24.5 H16.5 Z M35 16.5 L31.5 24.5 H38.5 Z" />
            <path
              d="M9.5 24.5 a3.5 2.4 0 0 0 7 0 M31.5 24.5 a3.5 2.4 0 0 0 7 0"
              fill="currentColor"
            />
          </g>
        </symbol>
      </svg>

      {/* Floating Round 3D WhatsApp Chat Orb + Liquid Glass Quick-Chat Box (0821-3719-2562) */}
      {!consultOpen && (
        <WhatsAppChatPopover
          open={waChatOpen}
          onToggle={() => setWaChatOpen((prev) => !prev)}
          onClose={() => setWaChatOpen(false)}
        />
      )}

      {/* Floating Konsultasi Daring chat trigger (bottom-left, compact on mobile, 3D extruded smoked-black glass) */}
      {!consultOpen && (
        <button
          type="button"
          onClick={handleOpenConsult}
          aria-label="Buka chat Konsultasi Daring"
          className="btn-3d-glass-black bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[64px] z-40 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold tracking-[0.01em] text-white sm:bottom-5 sm:left-5 sm:min-h-[50px] sm:gap-2.5 sm:px-5 sm:text-sm"
        >
          <svg
            className="relative z-10 h-4 w-4 shrink-0 text-[#e7ceff] drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.75)]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M4 5h16v11H9l-5 4z"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.3}
            />
          </svg>
          <span className="relative z-10 sm:hidden">
            {lang === 'en' ? 'Consult' : 'Konsultasi'}
          </span>
          <span className="relative z-10 hidden sm:inline">
            {lang === 'en' ? 'Online consult' : 'Konsultasi daring'}
          </span>
        </button>
      )}

      {/* Floating Quick-Exit safety button (always accessible above chat, compact on mobile, 3D extruded ruby-red glass) */}
      <button
        type="button"
        onClick={triggerQuickExit}
        aria-label="Keluar cepat dari situs ini"
        className="btn-3d-glass-red bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-[60] inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold tracking-[0.01em] text-white sm:bottom-5 sm:right-5 sm:min-h-[50px] sm:gap-2 sm:px-5 sm:text-sm"
      >
        <span className="relative z-10 text-[14px] leading-none sm:text-[15px]" aria-hidden="true">✕</span>
        <span className="relative z-10">
          {lang === 'en' ? 'Quick exit' : 'Keluar cepat'}
        </span>
        <small className="relative z-10 hidden font-medium opacity-95 sm:inline">(Esc 2×)</small>
      </button>

      {/* Sticky 3-Zone Top Bar with optical crystal Liquid Glass */}
      <header className="liquid-header sticky top-0 z-30">
        <div className="mx-auto flex min-h-[62px] max-w-[1240px] items-center justify-between gap-2 px-3.5 sm:min-h-[72px] sm:gap-4 sm:px-6 lg:gap-6 lg:px-8">
          {/* Zone 1: Brand mark */}
          <a
            href="#beranda"
            className="flex min-w-0 shrink-0 items-center gap-2 pr-1 text-[#141414] no-underline sm:gap-3 sm:pr-4 lg:border-r-[1.5px] lg:border-[#141414]/75 lg:pr-6"
          >
            <span className="logo-glass-3d h-10 w-11 shrink-0 sm:h-12 sm:w-[52px]">
              <svg className="h-6 w-7 text-[#5c2299] sm:h-8 sm:w-9" aria-hidden="true">
                <use href="#scale" />
              </svg>
            </span>
            <span className="whitespace-nowrap text-[13.5px] font-bold leading-[1.15] tracking-[-0.01em] sm:text-[15px]">
              Advokasi Transpuan
              <span className="block text-[11px] font-medium text-[#3d3542] sm:text-[13px]">
                &amp; Kelompok Tertindas
              </span>
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden flex-1 items-center gap-4 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-display whitespace-nowrap shrink-0 px-2 py-2 text-[16px] tracking-[0.02em] text-[#141414] transition-colors hover:text-[#7a3fb8]"
              >
                {lang === 'en' ? link.labelEn : link.labelId}
              </a>
            ))}
          </nav>

          {/* Zone 3: Accessibility & Language + Single primary CTA (desktop) + menu button (mobile) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <AccessibilityToolbar
              lang={lang}
              onChangeLang={setLang}
              open={a11yOpen}
              onToggle={() => setA11yOpen((prev) => !prev)}
              onClose={() => setA11yOpen(false)}
            />

            <a
              href="#bantuan"
              onClick={() => handleSelectTopic('Pendampingan hukum')}
              className="liquid-btn-lav font-display hidden min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full px-5 text-[15.5px] tracking-[0.03em] text-[#141414] lg:inline-flex"
            >
              <span className="relative z-10">
                {lang === 'en' ? 'Contact Us' : 'Hubungi Kami'}
              </span>
              <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              className="liquid-btn-clear grid h-10 w-10 cursor-pointer place-items-center rounded-full text-[#141414] sm:h-11 sm:w-11 lg:hidden"
            >
              <svg className="relative z-10 h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                {menuOpen ? (
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M3 6h18M3 12h18M3 18h18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-white/80 bg-gradient-to-b from-white/78 via-[#fbf4ff]/76 to-[#f5e7fe]/80 px-4 pb-5 pt-2.5 shadow-[0_22px_48px_-18px_rgba(74,29,124,0.34),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-[200%] lg:hidden"
          >
            <div className="flex flex-col divide-y divide-[#c391ec]/20">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-display flex min-h-[46px] items-center justify-between px-2 text-[18px] tracking-[0.02em] text-[#141414] hover:text-[#7a3fb8]"
                >
                  <span>{lang === 'en' ? link.labelEn : link.labelId}</span>
                  <svg className="h-4 w-4 text-[#7a3fb8]/70" aria-hidden="true">
                    <use href="#arr" />
                  </svg>
                </a>
              ))}
              <div className="pt-3.5">
                <a
                  href="#bantuan"
                  onClick={() => {
                    handleSelectTopic('Pendampingan hukum');
                    setMenuOpen(false);
                  }}
                  className="liquid-btn-lav font-display inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 text-[16.5px] tracking-[0.03em] text-[#141414]"
                >
                  <span className="relative z-10">
                    {lang === 'en' ? 'Contact Us' : 'Hubungi Kami'}
                  </span>
                  <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                    <use href="#arr" />
                  </svg>
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Optional English Allies & Emergency Quick-Guide Banner when EN mode is active */}
      {lang === 'en' && (
        <div
          role="region"
          aria-label="English Quick Guide for Allies and International Supporters"
          data-testid="english-guide-banner"
          className="relative z-20 border-b border-white/80 bg-[#f6ebfe]/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-[180%]"
        >
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs text-[#26123a] sm:px-6 lg:px-8">
            <p className="m-0 leading-relaxed">
              <strong className="font-bold text-[#5e2498]">English Overview:</strong>{' '}
              Free 24/7 legal aid, trauma-informed counseling, and nationwide safe-shelter referrals for transpuan &amp; marginalized communities in Indonesia. Emergency &amp; WhatsApp Hotline:{' '}
              <strong className="font-mono-label">0821-3719-2562</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildWhatsAppChatUrl('Hello, I am reaching out in English regarding support or solidarity partnership.')}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#168f46] px-3 py-1 font-bold text-white no-underline hover:brightness-110"
              >
                WhatsApp ↗
              </a>
              <a
                href="#dukung"
                className="rounded-full border border-[#8440c6]/45 bg-white/80 px-3 py-1 font-bold text-[#4a1d7c] no-underline hover:bg-white"
              >
                Support &amp; Transparency
              </a>
              <button
                type="button"
                onClick={() => setLang('id')}
                className="cursor-pointer rounded-full border border-[#cbb4e0] bg-transparent px-2.5 py-1 font-semibold text-[#4a1d7c] hover:bg-white/60"
              >
                Kembali ke ID
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10">
        <HeroSection
          lang={lang}
          onSelectTopic={handleSelectTopic}
          onOpenConsult={handleOpenConsult}
        />
        <ServicesSection onSelectTopic={handleSelectTopic} />
        <SafetyToolkitSection
          chronology={chronology}
          onChronologyChange={setChronology}
          onAskInChat={handleAskInChat}
          onJumpToHelpWithDraft={handleJumpToHelpWithDraft}
        />
        <AboutAndMosaicSection onOpenGallery={handleOpenGallery} />
        <EducationAndStoriesSection
          onOpenEducation={(item) => {
            if (item.id === 'artikel-video') {
              setModalContent(null);
              setConsultOpen(false);
              setGalleryState((prev) => ({ ...prev, open: false }));
              setArticleVideoOpen(true);
            } else {
              setArticleVideoOpen(false);
              setModalContent({ kind: 'education', item });
            }
          }}
          onOpenStory={(story) => {
            setArticleVideoOpen(false);
            setModalContent({ kind: 'story', story });
          }}
        />
        <SupportAndTransparencySection lang={lang} />
        <RecoveryAndHelpSection
          selectedTopic={selectedTopic}
          prefillDraft={formDraft}
          onSelectTopic={handleSelectTopic}
          onOpenConsult={handleOpenConsult}
          onOpenActivities={handleOpenActivities}
        />
      </main>

      {/* Footer with hand-painted organic top edge */}
      <footer className="dark-edge relative z-10 mt-14 bg-[#0d0c0e] pb-28 pt-12 text-[#d9d1de] sm:pb-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
            <div>
              <a
                href="#beranda"
                className="inline-flex items-center gap-3.5 text-white no-underline"
              >
                <span className="logo-glass-3d-dark h-12 w-[52px] shrink-0">
                  <svg className="h-8 w-9 text-[#e4c6ff]" aria-hidden="true">
                    <use href="#scale" />
                  </svg>
                </span>
                <span className="text-[15px] font-semibold leading-[1.15]">
                  Advokasi
                  <br />
                  Transpuan &amp;
                  <br />
                  Kelompok Tertindas
                </span>
              </a>
              <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#cfc6d4]">
                Bantuan hukum, pendampingan, dan perlindungan hak, tanpa
                diskriminasi.
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-[15px] font-semibold text-white">Navigasi</h3>
              <ul className="m-0 list-none space-y-1 p-0 text-[15px]">
                <li>
                  <a
                    href="#beranda"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Beranda
                  </a>
                </li>
                <li>
                  <a
                    href="#layanan"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Layanan
                  </a>
                </li>
                <li>
                  <a
                    href="#edukasi"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Edukasi
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-[15px] font-semibold text-white">Layanan</h3>
              <ul className="m-0 list-none space-y-1 p-0 text-[15px]">
                <li>
                  <a
                    href="#cerita"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Cerita
                  </a>
                </li>
                <li>
                  <a
                    href="#kegiatan"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Penyuluhan
                  </a>
                </li>
                <li>
                  <a
                    href="#kegiatan"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Kelompok dukungan
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-[15px] font-semibold text-white">Tentang</h3>
              <ul className="m-0 list-none space-y-1 p-0 text-[15px]">
                <li>
                  <a
                    href="#tentang"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Tentang kami
                  </a>
                </li>
                <li>
                  <a
                    href="#dukung"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Transparansi &amp; Donasi
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="#bantuan"
                    className="inline-block py-1 text-[#d9d1de] transition-colors hover:text-[#c391ec]"
                  >
                    Kontak
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-[#332d38] pt-5 text-[13px] text-[#b9afc2]">
            <span>© 2026 Advokasi Transpuan &amp; Kelompok Tertindas</span>
            <span>
              Hotline darurat &amp; WhatsApp: 0821-3719-2562 · Jika nyawa terancam,
              hubungi 112 · Situs ini tidak memakai pelacak atau cookie.
            </span>
          </div>
        </div>
      </footer>

      {/* Global intense lavender fairy-dust click burst overlay */}
      <LavenderFairyBurstOverlay />

      {/* Accessible modal reader for Edukasi & Cerita */}
      <ContentModal
        content={modalContent}
        onClose={() => setModalContent(null)}
        onRequestHelp={handleSelectTopic}
      />

      {/* Interactive Artikel & Video Edukasi Transpuan Hub */}
      <ArticleVideoHubModal
        open={articleVideoOpen}
        onClose={() => setArticleVideoOpen(false)}
        onAskInChat={handleAskInChat}
        onRequestHelp={handleSelectTopic}
      />

      {/* Interactive Galeri Karya Transpuan & Lelang Amal Yayasan Transpuan Yogyakarta */}
      <TranspuanArtGalleryModal
        open={galleryState.open}
        initialTab={galleryState.initialTab}
        initialArtworkId={galleryState.initialArtworkId}
        extraBidsByArtwork={auctionBids}
        onPlaceBid={handlePlaceBid}
        onClose={() => setGalleryState((prev) => ({ ...prev, open: false }))}
        onConfirmDonationInForm={handleConfirmDonationInForm}
      />

      {/* Interactive Daftar Kegiatan Komunitas Hub */}
      <ActivitiesHubModal
        open={activitiesOpen}
        registrationsByActivity={activityRegistrations}
        onRegisterActivity={handleRegisterActivity}
        onCancelRegistration={handleCancelActivityRegistration}
        onClose={() => setActivitiesOpen(false)}
        onAskInChat={handleAskInChat}
        onForwardToHelpForm={handleForwardActivityToHelpForm}
      />

      {/* Gemini-powered Konsultasi Daring chat box */}
      <ConsultationChatDrawer
        open={consultOpen}
        messages={chatMessages}
        pendingPrompt={pendingChatPrompt}
        onConsumePendingPrompt={() => setPendingChatPrompt(null)}
        onMessagesChange={setChatMessages}
        onClose={() => setConsultOpen(false)}
        onJumpToHelpForm={handleJumpToHelpFromChat}
      />
    </div>
  );
}
