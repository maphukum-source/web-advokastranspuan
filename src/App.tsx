/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutAndMosaicSection } from './components/AboutAndMosaicSection';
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
import {
  TranspuanArtGalleryModal,
  type GalleryTab,
} from './components/TranspuanArtGalleryModal';
import { LavenderFairyBurstOverlay } from './components/WatercolorEffects';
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
  { href: '#beranda', label: 'Beranda' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#panduan-interaktif', label: 'Alat Bantu' },
  { href: '#edukasi', label: 'Edukasi' },
  { href: '#cerita', label: 'Cerita' },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<HelpTopic>('Pendampingan hukum');
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const [articleVideoOpen, setArticleVideoOpen] = useState(false);
  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);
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
    setMenuOpen(false);
    setConsultOpen(true);
  }, []);

  const handleAskInChat = useCallback((prompt: string) => {
    setModalContent(null);
    setArticleVideoOpen(false);
    setActivitiesOpen(false);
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

      {/* Floating Round 3D WhatsApp Chat Orb (directly above Konsultasi Daring, linked to 0821-3719-2562) */}
      {!consultOpen && (
        <div className="group fixed bottom-[86px] left-5 z-40 flex items-center gap-2.5">
          <a
            href="https://wa.me/6282137192562?text=Halo%20Tim%20Advokasi%20Transpuan%20%26%20Kelompok%20Tertindas%2C%20saya%20membutuhkan%20bantuan%20atau%20konsultasi%20rahasia."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp Hotline 0821-3719-2562"
            title="Chat WhatsApp · 0821-3719-2562"
            className="btn-3d-glass-wa inline-flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full text-white no-underline"
          >
            <svg
              className="relative z-10 h-7 w-7 fill-current drop-shadow-[0_1.5px_3px_rgba(4,56,22,0.65)]"
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <path d="M16.01 3C8.84 3 3 8.83 3 16c0 2.3.6 4.55 1.74 6.53L3 29l6.65-1.74A12.94 12.94 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3Zm0 23.62c-1.97 0-3.9-.53-5.59-1.53l-.4-.24-3.95 1.03 1.06-3.85-.26-.41A10.59 10.59 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62S26.62 10.14 26.62 16 21.86 26.62 16.01 26.62Zm5.83-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
            </svg>
          </a>
          <span
            aria-hidden="true"
            className="liquid-glass pointer-events-none hidden translate-x-[-6px] whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-[#141414] opacity-0 transition duration-200 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block"
          >
            Chat WhatsApp · 0821-3719-2562
          </span>
        </div>
      )}

      {/* Floating Konsultasi Daring chat trigger (bottom-left, 3D extruded smoked-black glass) */}
      {!consultOpen && (
        <button
          type="button"
          onClick={handleOpenConsult}
          aria-label="Buka chat Konsultasi Daring"
          className="btn-3d-glass-black bottom-5 left-5 z-40 inline-flex min-h-[50px] cursor-pointer items-center gap-2.5 rounded-full px-5 text-sm font-bold tracking-[0.01em] text-white"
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
          <span className="relative z-10">Konsultasi daring</span>
        </button>
      )}

      {/* Floating Quick-Exit safety button (always accessible above chat, 3D extruded ruby-red glass) */}
      <button
        type="button"
        onClick={triggerQuickExit}
        aria-label="Keluar cepat dari situs ini"
        className="btn-3d-glass-red bottom-5 right-5 z-[60] inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-bold tracking-[0.01em] text-white"
      >
        <span className="relative z-10 text-[15px] leading-none" aria-hidden="true">✕</span>
        <span className="relative z-10">Keluar cepat</span>
        <small className="relative z-10 hidden font-medium opacity-95 sm:inline">(Esc 2×)</small>
      </button>

      {/* Sticky 3-Zone Top Bar with luminous Liquid Glass translucency */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-[#fdf8f8]/30 shadow-[0_12px_32px_-20px_rgba(110,48,175,0.34),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-lg backdrop-saturate-[1.75]">
        <div className="mx-auto flex min-h-[72px] max-w-[1240px] items-center justify-between gap-6 px-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Brand mark */}
          <a
            href="#beranda"
            className="flex shrink-0 items-center gap-3 pr-6 text-[#141414] no-underline lg:border-r-[1.5px] lg:border-[#141414]/75"
          >
            <svg className="h-10 w-11 shrink-0 text-[#7a3fb8]" aria-hidden="true">
              <use href="#scale" />
            </svg>
            <span className="whitespace-nowrap text-[15px] font-semibold leading-[1.15]">
              Advokasi Transpuan
              <span className="block text-[13px] font-medium text-[#3d3542]">
                &amp; Kelompok Tertindas
              </span>
            </span>
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden flex-1 items-center gap-5 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-display whitespace-nowrap shrink-0 px-2.5 py-2 text-[16px] tracking-[0.02em] text-[#141414] transition-colors hover:text-[#7a3fb8]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary CTA (desktop) + menu button (mobile) */}
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="#bantuan"
              onClick={() => handleSelectTopic('Pendampingan hukum')}
              className="liquid-btn-lav font-display hidden min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414] lg:inline-flex"
            >
              <span className="relative z-10">Hubungi Kami</span>
              <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                <use href="#arr" />
              </svg>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              className="liquid-btn-clear grid h-11 w-11 cursor-pointer place-items-center rounded-full text-[#141414] lg:hidden"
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
            className="border-t border-white/60 bg-[#fdf8f8]/58 px-4 pb-5 pt-2 backdrop-blur-xl backdrop-saturate-150 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-display flex min-h-[44px] items-center px-2 text-[17px] tracking-[0.02em] text-[#141414] hover:text-[#7a3fb8]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#bantuan"
                onClick={() => {
                  handleSelectTopic('Pendampingan hukum');
                  setMenuOpen(false);
                }}
                className="liquid-btn-lav font-display mt-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-[16px] tracking-[0.03em] text-[#141414]"
              >
                <span className="relative z-10">Hubungi Kami</span>
                <svg className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true">
                  <use href="#arr" />
                </svg>
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="relative z-10">
        <HeroSection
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
        <RecoveryAndHelpSection
          selectedTopic={selectedTopic}
          prefillDraft={formDraft}
          onSelectTopic={handleSelectTopic}
          onOpenConsult={handleOpenConsult}
          onOpenActivities={handleOpenActivities}
        />
      </main>

      {/* Footer with hand-painted organic top edge */}
      <footer className="dark-edge relative z-10 mt-14 bg-[#0d0c0e] pb-16 pt-12 text-[#d9d1de]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
            <div>
              <a
                href="#beranda"
                className="inline-flex items-center gap-3 text-white no-underline"
              >
                <svg className="h-10 w-11 shrink-0 text-[#c391ec]" aria-hidden="true">
                  <use href="#scale" />
                </svg>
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
