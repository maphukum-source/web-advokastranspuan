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
      <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 gap-y-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[0.9fr_repeat(4,1fr)] lg:gap-y-0 lg:px-8">
        <div className="relative pr-6 sm:col-span-2 lg:col-span-1 lg:py-2">
          <FairyDustCanvas
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)]"
            colors={['255,255,255', '245,230,255', '230,200,255', '255,220,245']}
            density={18}
          />
          <h2
            className="font-display relative z-10 text-[clamp(34px,3.6vw,50px)] leading-[0.95] text-[#141414]"
            aria-label="Layanan kami"
          >
            <AnimatedChars text="Layanan" baseDelay={0.05} stepDelay={0.025} seed={11} />
            <br />
            <AnimatedChars text="kami" baseDelay={0.22} stepDelay={0.025} seed={12} />
          </h2>
        </div>

        {SERVICES.map((svc, idx) => (
          <div
            key={svc.number}
            className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 lg:border-l-[1.5px] lg:border-[#141414]/22 lg:px-6 lg:py-2"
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
                className="font-display mb-2 mt-2.5 text-[clamp(22px,2vw,28px)] leading-[0.96] text-[#141414]"
                aria-label={svc.title}
              >
                <AnimatedChars
                  text={svc.title}
                  baseDelay={0.24 + idx * 0.1}
                  stepDelay={0.02}
                  seed={30 + idx}
                />
              </h3>
              <p className="mb-2.5 max-w-[23ch] text-[14.5px] leading-[1.4] text-[#2b2030]">
                {svc.description}
              </p>
            </div>
            <a
              href="#bantuan"
              onClick={() => onSelectTopic(svc.title)}
              aria-label={`Ajukan ${svc.title}`}
              className="liquid-btn-clear mt-1 inline-flex min-h-[40px] self-start items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#141414]"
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
