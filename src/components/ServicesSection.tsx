import { useEffect, useRef, useState } from 'react';
import { SERVICES } from '../data/advocacyContent';
import type { HelpTopic } from '../utils/advocacy';
import {
  AnimatedChars,
  ButterflyRibbonLayer,
  FairyDustCanvas,
} from './WatercolorEffects';

interface ServicesSectionProps {
  onSelectTopic: (topic: HelpTopic) => void;
}

export function ServicesSection({ onSelectTopic }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="layanan"
      ref={sectionRef}
      className={`svc-ribbon py-7 sm:py-9 ${inView ? 'anim-go' : ''}`}
    >
      <ButterflyRibbonLayer />
      <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[0.82fr_repeat(4,1fr)] lg:items-stretch lg:px-8">
        <div className="relative flex flex-col justify-center pr-4 sm:col-span-2 lg:col-span-1 lg:py-2">
          <FairyDustCanvas
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
            colors={['255,255,255', '245,230,255', '230,200,255', '255,220,245']}
            density={18}
          />
          <h2
            className="font-display relative z-10 text-[clamp(32px,3.6vw,50px)] leading-[0.95] text-[#141414]"
            aria-label="Layanan kami"
          >
            <AnimatedChars text="Layanan" baseDelay={0.05} stepDelay={0.025} seed={11} />
            <span className="inline lg:hidden"> </span>
            <br className="hidden lg:block" />
            <AnimatedChars text="kami" baseDelay={0.22} stepDelay={0.025} seed={12} />
          </h2>
        </div>

        {SERVICES.map((svc, idx) => (
          <div
            key={svc.number}
            className="liquid-glass-ribbon group flex flex-col justify-between rounded-2xl p-5 sm:p-5 lg:px-5 lg:py-5"
          >
            <div>
              <div
                className="font-display text-[28px] leading-none text-[#4a1d7c] tabular-nums"
                aria-label={svc.number}
              >
                <AnimatedChars
                  text={svc.number}
                  baseDelay={0.18 + idx * 0.1}
                  stepDelay={0.025}
                  seed={20 + idx}
                />
              </div>
              <h3
                className="font-display mb-2 mt-2.5 text-[clamp(22px,1.9vw,26px)] leading-[0.98] text-[#141414]"
                aria-label={svc.title}
              >
                <AnimatedChars
                  text={svc.title}
                  baseDelay={0.24 + idx * 0.1}
                  stepDelay={0.02}
                  seed={30 + idx}
                />
              </h3>
              <p className="mb-3.5 max-w-[38ch] text-[14.5px] font-medium leading-[1.48] text-[#1d1226] lg:max-w-[24ch]">
                {svc.description}
              </p>
            </div>
            <a
              href="#bantuan"
              onClick={() => onSelectTopic(svc.title)}
              aria-label={`Ajukan ${svc.title}`}
              className="liquid-btn-clear mt-1.5 inline-flex min-h-[42px] self-start items-center gap-2 rounded-full px-5 text-sm font-bold text-[#141414]"
            >
              <span className="relative z-10">Ajukan</span>
              <svg
                className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                <use href="#arr" />
              </svg>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
