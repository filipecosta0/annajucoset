import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CategoryStrip } from '../components/CategoryStrip';
import { ConceptDivider } from '../components/ConceptDivider';
import { HeroBanner } from '../components/HeroBanner';
import { ProductCard } from '../components/ProductCard';
import { MAIN_CATEGORIES } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';
import type { MainCategorySlug } from '../types/store';

type ShowcaseTab = 'todos' | MainCategorySlug;

export const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('todos');
  const { products } = useCatalog();

  const showcasedProducts = useMemo(() => {
    const filtered =
      activeTab === 'todos'
        ? products
        : products.filter((p) => p.categories.includes(activeTab));
    return filtered.slice(0, 8);
  }, [activeTab, products]);

  return (
    <main className="animate-fade-in">
      {/* 1. Hero Banner Editorial */}
      <HeroBanner />

      {/* 2. Navegação Visual por Categorias */}
      <CategoryStrip />

      {/* 3. Vitrine de Destaques (Product Grid 4 col desktop / 2 col mobile) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-[#EAE6DF] pb-5 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Vitrine de Destaques
            </span>
            <h2 className="font-editorial mt-1.5 text-3xl font-medium text-[#2B2B2B] sm:text-4xl">
              Peças Desejo da Temporada
            </h2>
          </div>

          {/* Quick Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('todos')}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'todos'
                  ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                  : 'border-[#EAE6DF] bg-[#FAFAFA] text-[#6E6E6E] hover:border-[#C5A059] hover:text-[#2B2B2B]'
              }`}
            >
              Todos
            </button>
            {MAIN_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveTab(cat.slug)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  activeTab === cat.slug
                    ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                    : 'border-[#EAE6DF] bg-[#FAFAFA] text-[#6E6E6E] hover:border-[#C5A059] hover:text-[#2B2B2B]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {showcasedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to={activeTab === 'todos' ? '/colecao' : `/colecao/${activeTab}`}
            className="group inline-flex items-center gap-2.5 rounded-[10px] border border-[#C5A059] bg-white px-7 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase transition-all duration-300 hover:bg-[#2B2B2B] hover:border-[#2B2B2B] hover:text-white"
          >
            Ver Catálogo Completo &amp; Filtros
            <ArrowRight className="h-4 w-4 text-[#C5A059] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* 4. Banner Divisório de Conceito */}
      <ConceptDivider />

      {/* 5. Dual Editorial Spotlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/colecao/moda-intima"
            className="group relative flex min-h-[340px] items-end overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-7 sm:p-9"
          >
            <img
              src="/images/prod-body-red.jpg"
              alt="Moda Íntima Annaju Closet"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B2B2B]/75 via-[#2B2B2B]/20 to-transparent" />
            <div className="relative z-10 max-w-sm text-white">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#E8D9BA] uppercase">
                Linha Atelier
              </span>
              <h3 className="font-editorial mt-1.5 text-3xl font-medium">
                Moda Íntima &amp; Bodys
              </h3>
              <p className="mt-1.5 text-xs text-white/85">
                Renda Chantilly, tule illusion e modelagens que valorizam cada curva.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 border-b border-[#E8D9BA] pb-0.5 text-[11px] font-semibold tracking-wider uppercase">
                Explorar Moda Íntima →
              </span>
            </div>
          </Link>

          <Link
            to="/colecao/moda-esportiva"
            className="group relative flex min-h-[340px] items-end overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-7 sm:p-9"
          >
            <img
              src="/images/hero-fitness.jpg"
              alt="Moda Esportiva Annaju Closet"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B2B2B]/75 via-[#2B2B2B]/20 to-transparent" />
            <div className="relative z-10 max-w-sm text-white">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#E8D9BA] uppercase">
                Performance &amp; Conforto
              </span>
              <h3 className="font-editorial mt-1.5 text-3xl font-medium">
                Moda Esportiva Feminina
              </h3>
              <p className="mt-1.5 text-xs text-white/85">
                Tops, leggings e conjuntos seamless com compressão inteligente.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 border-b border-[#E8D9BA] pb-0.5 text-[11px] font-semibold tracking-wider uppercase">
                Explorar Moda Esportiva →
              </span>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
};
