import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { CollectionToolbar, SmartFilterBar } from '../components/SmartFilterBar';
import { MAIN_CATEGORIES, VISUAL_CATEGORIES } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';
import type { FilterState, MainCategorySlug, VisualCategorySlug } from '../types/store';

export const CollectionPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { products } = useCatalog();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory =
    (slug as MainCategorySlug | VisualCategorySlug | undefined) ?? 'todas';

  const [filters, setFilters] = useState<FilterState>({
    category: activeCategory,
    sizes: [],
    colors: [],
    fabrics: [],
    supportLevels: [],
    sortBy: 'featured',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const categoryMeta = useMemo(() => {
    if (!slug || slug === 'todas') {
      return {
        title: 'Todo o Catálogo',
        description:
          'Curadoria completa Annaju Closet em moda íntima feminina e activewear de alta tecnologia.',
      };
    }
    const main = MAIN_CATEGORIES.find((c) => c.slug === slug);
    if (main) return { title: main.label, description: main.description };

    const visual = VISUAL_CATEGORIES.find((c) => c.slug === slug);
    if (visual) {
      return {
        title: visual.title,
        description: `${visual.subtitle} — peças selecionadas com acabamento impecável.`,
      };
    }

    return {
      title: 'Coleção Annaju Closet',
      description: 'Leveza, sofisticação e conforto em cada detalhe.',
    };
  }, [slug]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (activeCategory !== 'todas') {
        const matchesMain = p.categories.includes(
          activeCategory as MainCategorySlug
        );
        const matchesVisual = p.visualCategory === activeCategory;
        if (!matchesMain && !matchesVisual) return false;
      }
      if (
        filters.sizes.length > 0 &&
        !filters.sizes.some((s) => p.sizes.includes(s))
      ) {
        return false;
      }
      if (
        filters.colors.length > 0 &&
        !filters.colors.some((c) => p.colors.some((pc) => pc.name === c))
      ) {
        return false;
      }
      if (
        filters.fabrics.length > 0 &&
        !filters.fabrics.includes(p.fabric)
      ) {
        return false;
      }
      if (
        filters.supportLevels.length > 0 &&
        !filters.supportLevels.includes(p.supportLevel)
      ) {
        return false;
      }
      return true;
    });

    if (filters.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === 'newest') {
      list = [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    }
    return list;
  }, [activeCategory, filters, products]);

  return (
    <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-10 sm:px-6 lg:px-8 lg:py-12 animate-fade-in">
      {/* Breadcrumb & Header */}
      <nav className="mb-4 flex items-center gap-2 text-xs text-[#6E6E6E]">
        <Link to="/" className="hover:text-[#2B2B2B]">
          Início
        </Link>
        <span>/</span>
        <span className="font-medium text-[#C5A059]">{categoryMeta.title}</span>
      </nav>

      <div className="mb-8 border-b border-[#EAE6DF] pb-7">
        <h1 className="font-editorial text-4xl font-medium text-[#2B2B2B] sm:text-5xl">
          {categoryMeta.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E6E6E]">
          {categoryMeta.description}
        </p>

        {/* Quick category pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/colecao"
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !slug
                ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                : 'border-[#EAE6DF] bg-[#FAFAFA] text-[#6E6E6E] hover:border-[#C5A059]'
            }`}
          >
            Todas as Peças
          </Link>
          {MAIN_CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to={`/colecao/${c.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                slug === c.slug
                  ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                  : 'border-[#EAE6DF] bg-[#FAFAFA] text-[#6E6E6E] hover:border-[#C5A059]'
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Toolbar de contagem + ordenação (largura total, nunca comprimida) */}
      <CollectionToolbar
        filters={filters}
        onChange={setFilters}
        totalResults={filteredProducts.length}
        mobileOpen={mobileFiltersOpen}
        setMobileOpen={setMobileFiltersOpen}
      />

      {/* Layout: Desktop Sidebar + Product Grid */}
      <div className="grid w-full min-w-0 gap-8 lg:grid-cols-12">
        <div className="w-full min-w-0 lg:col-span-3">
          <SmartFilterBar filters={filters} onChange={setFilters} />
        </div>

        <div className="w-full min-w-0 lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] py-16 text-center">
              <p className="font-editorial text-2xl text-[#2B2B2B]">
                Nenhuma peça corresponde aos filtros selecionados
              </p>
              <p className="mt-1.5 text-xs text-[#6E6E6E]">
                Ajuste os filtros de tamanho, tecido ou sustentação para ver mais opções.
              </p>
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    ...filters,
                    sizes: [],
                    colors: [],
                    fabrics: [],
                    supportLevels: [],
                  })
                }
                className="mt-5 rounded-[9px] bg-[#2B2B2B] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#D91A1A] cursor-pointer"
              >
                Limpar Filtros
              </button>
            </div>
          ) : (
            <div className="grid w-full min-w-0 grid-cols-2 gap-4 sm:gap-5 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
