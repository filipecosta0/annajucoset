import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { formatBRL } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';
import { useStore } from '../context/StoreContext';

const POPULAR_TERMS = [
  'Renda Chantilly',
  'Seamless',
  'Body Rubi',
  'Alta Sustentação',
  'Pijama Seda',
  'Yoga & Pilates',
];

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const { products } = useCatalog();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const closeModal = useCallback(() => {
    setQuery('');
    setIsSearchOpen(false);
  }, [setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeModal]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortTagline.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.supportLevel.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q)) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [query, products]);

  if (!isSearchOpen) return null;

  const handleSelectProduct = (slug: string) => {
    closeModal();
    navigate(`/produto/${slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#2B2B2B]/40 px-4 pt-16 backdrop-blur-sm animate-fade-in sm:pt-24"
      onClick={closeModal}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-white shadow-[0_20px_60px_rgba(43,43,43,0.16)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#EAE6DF] px-5 py-4">
          <Search className="h-5 w-5 text-[#C5A059]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por lingerie, legging, renda, nível de sustentação..."
            className="w-full bg-transparent text-sm text-[#2B2B2B] placeholder:text-[#6E6E6E]/70 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
            >
              Limpar
            </button>
          )}
          <button
            type="button"
            onClick={closeModal}
            aria-label="Fechar busca"
            className="rounded-full p-1.5 text-[#6E6E6E] transition-colors hover:bg-[#FAFAFA] hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick suggestions */}
        <div className="border-b border-[#F4F1EC] bg-[#FAFAFA] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-[#C5A059] uppercase">
              <Sparkles className="h-3 w-3" /> Buscas populares:
            </span>
            {POPULAR_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-full border border-[#EAE6DF] bg-white px-3 py-1 text-[11px] text-[#6E6E6E] transition-colors hover:border-[#C5A059] hover:text-[#2B2B2B] cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Autocomplete results */}
        <div className="max-h-[380px] overflow-y-auto p-4">
          <p className="mb-3 px-1 text-[11px] font-semibold tracking-wider text-[#6E6E6E] uppercase">
            {query.trim()
              ? `${results.length} resultado${results.length === 1 ? '' : 's'} encontrado${results.length === 1 ? '' : 's'}`
              : 'Sugestões em Destaque'}
          </p>

          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-editorial text-xl text-[#2B2B2B]">
                Nenhuma peça encontrada para &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#6E6E6E]">
                Tente buscar por renda, seamless, champagne, body ou pijamas.
              </p>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {results.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProduct(item.slug)}
                  className="group flex items-center gap-3 rounded-[10px] border border-transparent bg-[#FAFAFA] p-2 text-left transition-all hover:border-[#C5A059]/60 hover:bg-white cursor-pointer"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="h-16 w-14 rounded-[7px] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-medium tracking-wider text-[#C5A059] uppercase">
                      {item.fabric}
                    </span>
                    <p className="truncate font-editorial text-base font-medium text-[#2B2B2B] group-hover:text-[#D91A1A]">
                      {item.name}
                    </p>
                    <p className="text-xs font-semibold text-[#2B2B2B]">
                      {formatBRL(item.price)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#C5A059] opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
