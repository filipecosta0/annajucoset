import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export const HeroBanner: React.FC = () => {
  const { siteConfig } = useCatalog();
  const configured = siteConfig.heroBanners.filter((banner) => banner.imageDesktop);
  const activeBanners = configured.filter((banner) => banner.active);
  const slides = activeBanners.length > 0 ? activeBanners : configured;
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, siteConfig.heroBanners]);

  if (slides.length === 0) return null;

  const current = slides[safeIndex];

  return (
    <section
      className="relative w-full overflow-hidden bg-[#F7F4EF]"
      aria-label="Destaques editoriais Annaju Closet"
    >
      <div className="relative h-[520px] sm:h-[580px] lg:h-[640px] w-full">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              idx === safeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <picture>
              <source media="(max-width: 767px)" srcSet={slide.imageMobile || slide.imageDesktop} />
              <img
                src={slide.imageDesktop}
                alt={slide.imageAlt || slide.title}
                className="h-full w-full object-cover object-center"
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/92 via-[#FFFFFF]/65 to-transparent sm:via-[#FFFFFF]/55" />
          </div>
        ))}

        <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-6 sm:px-8 lg:px-12">
          <div key={current.id} className="max-w-xl animate-fade-up">
            {current.eyebrow && (
              <div className="mb-4 inline-flex items-center gap-2.5">
                <span className="h-[1px] w-8 bg-[#C5A059]" />
                <span className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
                  {current.eyebrow}
                </span>
              </div>
            )}

            <h1 className="font-editorial text-4xl font-medium leading-[1.08] tracking-tight text-[#2B2B2B] sm:text-5xl lg:text-[58px]">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#6E6E6E] sm:text-base">
                {current.subtitle}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={current.ctaHref || '/colecao'}
                className="group inline-flex items-center gap-2.5 rounded-[10px] bg-[#D91A1A] px-7 py-3.5 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-[0_8px_24px_rgba(217,26,26,0.22)] transition-all duration-300 hover:bg-[#B81414] hover:shadow-[0_10px_28px_rgba(217,26,26,0.3)]"
              >
                {current.ctaLabel || 'Explorar Coleção'}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              {current.secondaryHref && current.secondaryLabel && (
                <Link
                  to={current.secondaryHref}
                  className="inline-flex items-center gap-2 rounded-[10px] border border-[#C5A059]/60 bg-white/80 px-6 py-3.5 text-xs font-semibold tracking-[0.1em] text-[#2B2B2B] uppercase backdrop-blur-sm transition-all duration-300 hover:border-[#C5A059] hover:bg-white"
                >
                  {current.secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="absolute bottom-6 left-0 right-0 z-20 mx-auto flex max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12">
            <div className="flex items-center gap-2.5">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Ver slide ${slide.eyebrow || slide.title}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === safeIndex
                      ? 'w-9 bg-[#C5A059]'
                      : 'w-2.5 bg-[#2B2B2B]/25 hover:bg-[#C5A059]/60'
                  }`}
                />
              ))}
            </div>

            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                aria-label="Banner anterior"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE6DF] bg-white/85 text-[#2B2B2B] backdrop-blur-sm transition-colors hover:border-[#C5A059] hover:text-[#C5A059] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Próximo banner"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE6DF] bg-white/85 text-[#2B2B2B] backdrop-blur-sm transition-colors hover:border-[#C5A059] hover:text-[#C5A059] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
