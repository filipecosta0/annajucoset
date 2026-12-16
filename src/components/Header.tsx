import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const Header: React.FC = () => {
  const {
    cartCount,
    favorites,
    setIsCartOpen,
    setIsSearchOpen,
    setIsAccountOpen,
    setIsWelcomeOpen,
    welcomeClaimedEmail,
    appliedCoupon,
  } = useStore();
  const { siteConfig } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const topMessages = siteConfig.topBar.messages.map((message) => message.trim()).filter(Boolean);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!siteConfig.topBar.active || topMessages.length < 2) return;
    const timer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % topMessages.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [siteConfig.topBar.active, siteConfig.topBar.messages, topMessages.length]);

  return (
    <header className="sticky top-0 z-40 w-full max-w-full transition-all duration-300">
      {/* Top thin announcement bar */}
      {siteConfig.topBar.active && (
      <div
        className={`border-b border-white/20 bg-[#E31E18] text-white transition-all duration-300 overflow-hidden ${
          scrolled ? 'max-h-0 opacity-0 border-none' : 'max-h-24 opacity-100'
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl min-w-0 items-center justify-between gap-3 px-4 py-2 text-[11px] tracking-[0.08em] uppercase sm:px-6">
          <span className="hidden shrink-0 text-white/90 sm:inline">
            {siteConfig.topBar.leftText}
          </span>
          <p
            key={topMessages[messageIndex % Math.max(topMessages.length, 1)]}
            className="mx-auto min-w-0 flex-1 break-words text-center font-normal text-white sm:mx-0 animate-fade-in"
          >
            {topMessages[messageIndex % Math.max(topMessages.length, 1)]}
          </p>
          {!welcomeClaimedEmail ? (
            <button
              onClick={() => setIsWelcomeOpen(true)}
              className="hidden shrink-0 items-center gap-1.5 text-[11px] font-bold text-white underline-offset-4 hover:underline md:inline-flex cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[#F5D799]" />
              {siteConfig.topBar.ctaText}
            </button>
          ) : (
            <span className="hidden shrink-0 text-[11px] font-bold text-[#F5D799] md:inline">
              {appliedCoupon ? `Cupom ${appliedCoupon} ativo` : 'Oferta ativa'}
            </span>
          )}
        </div>
      </div>
      )}

      {/* Main sticky minimalist navbar */}
      <div
        className={`border-b border-[#F5D799]/35 bg-[#C81E1E] text-white transition-all duration-300 ${
          scrolled ? 'py-2 shadow-[0_6px_24px_rgba(43,43,43,0.14)]' : 'py-3.5'
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl min-w-0 items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="rounded-lg p-2 text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Brand Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center focus:outline-none"
            aria-label="Annaju Closet Home"
          >
            <BrandLogo variant="white" compact={scrolled} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden min-w-0 items-center gap-5 lg:flex xl:gap-7"
            aria-label="Categorias principais"
          >
            {MAIN_CATEGORIES.map((cat) => {
              const isActive = location.pathname === `/colecao/${cat.slug}`;
              const isPromo = cat.slug === 'promocoes';
              return (
                <Link
                  key={cat.slug}
                  to={`/colecao/${cat.slug}`}
                  className={`group relative py-1 text-[13px] tracking-[0.06em] uppercase transition-colors ${
                    isPromo
                      ? 'font-semibold text-white hover:text-[#F5D799]'
                      : isActive
                        ? 'font-semibold text-white'
                        : 'font-medium text-white/90 hover:text-white'
                  }`}
                >
                  {cat.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#F5D799] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Utility Icons */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Buscar produtos"
              className="flex items-center gap-1.5 rounded-full px-2.5 py-2 text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              <Search className="h-[19px] w-[19px] stroke-[1.7]" />
              <span className="hidden text-xs font-medium tracking-wide text-white/95 xl:inline">
                Buscar
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              aria-label="Minha Conta e Favoritos"
              className="relative rounded-full p-2 text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              <User className="h-[19px] w-[19px] stroke-[1.7]" />
              {favorites.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F5D799]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Abrir sacola de compras"
              className="relative flex items-center gap-1.5 rounded-full px-2.5 py-2 text-white transition-colors hover:bg-white/15 cursor-pointer"
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.7]" />
              {cartCount > 0 && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#C81E1E]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[#EAE6DF] bg-white px-6 py-5 shadow-lg lg:hidden animate-fade-in">
          <nav className="flex flex-col gap-3">
            {MAIN_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/colecao/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between border-b border-[#F4F1EC] py-2.5 text-sm font-medium tracking-wide uppercase ${
                  cat.slug === 'promocoes' ? 'text-[#D91A1A]' : 'text-[#2B2B2B]'
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-xs text-[#C5A059]">Explorar →</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsAccountOpen(true);
              }}
              className="mt-2 flex items-center gap-2 text-xs font-medium text-[#6E6E6E]"
            >
              <Heart className="h-4 w-4 text-[#C5A059]" />
              Meus Favoritos ({favorites.length}) &amp; Pedidos
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
