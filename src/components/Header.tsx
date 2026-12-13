import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/catalog';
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
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* Top thin announcement bar */}
      <div
        className={`border-b border-[#EAE6DF] bg-[#FAFAFA] text-[#2B2B2B] transition-all duration-300 overflow-hidden ${
          scrolled ? 'max-h-0 opacity-0 border-none' : 'max-h-10 opacity-100'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-[11px] tracking-[0.08em] uppercase sm:px-6">
          <span className="hidden text-[#6E6E6E] sm:inline">
            Curadoria em Moda Íntima &amp; Esportiva
          </span>
          <p className="mx-auto font-medium text-[#2B2B2B] sm:mx-0">
            Frete Grátis acima de{' '}
            <span className="font-semibold text-[#C5A059]">R$ 299,90</span>
            <span className="mx-2 text-[#C5A059]">•</span>
            Até 6x sem juros
            <span className="mx-2 hidden text-[#C5A059] sm:inline">•</span>
            <span className="hidden sm:inline">5% OFF no Pix</span>
          </p>
          {!welcomeClaimedEmail ? (
            <button
              onClick={() => setIsWelcomeOpen(true)}
              className="hidden items-center gap-1 text-[11px] font-medium text-[#D91A1A] hover:underline md:inline-flex cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[#C5A059]" />
              Ganhe 10% OFF
            </button>
          ) : (
            <span className="hidden text-[11px] text-[#C5A059] md:inline">
              Cupom ANNAJU10 ativo
            </span>
          )}
        </div>
      </div>

      {/* Main sticky minimalist navbar */}
      <div
        className={`border-b border-[#EAE6DF]/80 bg-white/95 backdrop-blur-md transition-all duration-300 ${
          scrolled ? 'py-2 shadow-[0_6px_24px_rgba(43,43,43,0.05)]' : 'py-3.5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              className="rounded-lg p-2 text-[#2B2B2B] transition-colors hover:bg-[#FAFAFA]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center focus:outline-none"
            aria-label="Annaju Closet Home"
          >
            <BrandLogo variant="dark" compact={scrolled} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Categorias principais">
            {MAIN_CATEGORIES.map((cat) => {
              const isActive = location.pathname === `/colecao/${cat.slug}`;
              const isPromo = cat.slug === 'promocoes';
              return (
                <Link
                  key={cat.slug}
                  to={`/colecao/${cat.slug}`}
                  className={`relative py-1 text-[13px] font-medium tracking-[0.06em] uppercase transition-colors ${
                    isPromo
                      ? 'text-[#D91A1A] hover:text-[#B81414]'
                      : isActive
                        ? 'text-[#2B2B2B]'
                        : 'text-[#6E6E6E] hover:text-[#2B2B2B]'
                  }`}
                >
                  {cat.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#C5A059] transition-all duration-300 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Buscar produtos"
              className="flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[#2B2B2B] transition-colors hover:bg-[#FAFAFA] hover:text-[#C5A059] cursor-pointer"
            >
              <Search className="h-[19px] w-[19px] stroke-[1.6]" />
              <span className="hidden text-xs font-medium tracking-wide text-[#6E6E6E] xl:inline">
                Buscar
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              aria-label="Minha Conta e Favoritos"
              className="relative rounded-full p-2 text-[#2B2B2B] transition-colors hover:bg-[#FAFAFA] hover:text-[#C5A059] cursor-pointer"
            >
              <User className="h-[19px] w-[19px] stroke-[1.6]" />
              {favorites.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C5A059]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Abrir sacola de compras"
              className="relative flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[#2B2B2B] transition-colors hover:bg-[#FAFAFA] cursor-pointer"
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.6]" />
              {cartCount > 0 && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#D91A1A] px-1 text-[10px] font-semibold text-white">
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
