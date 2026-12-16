import React from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type {
  FabricType,
  FilterState,
  SizeOption,
  SupportLevel,
} from '../types/store';

const SIZES: SizeOption[] = ['P', 'M', 'G', 'GG', 'Único'];

const COLOR_OPTIONS = [
  { name: 'Marfim Pérola', hex: '#F3EDE2' },
  { name: 'Champagne', hex: '#D8C3A5' },
  { name: 'Vermelho Rubi', hex: '#B91C24' },
  { name: 'Grafite Absoluto', hex: '#383B3E' },
  { name: 'Areia Mineral', hex: '#D4C7B4' },
  { name: 'Rosé Sutil', hex: '#E3C3BD' },
];

const FABRICS: FabricType[] = [
  'Renda Chantilly',
  'Cetim de Seda',
  'Poliamida Seamless',
  'Poliamida Power',
  'Modal Soft',
];

const SUPPORT_LEVELS: SupportLevel[] = ['Leve', 'Média', 'Alta'];

interface FilterPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
}

interface CollectionToolbarProps extends FilterPanelProps {
  totalResults: number;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

function toggleArrayItem<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function countActiveFilters(filters: FilterState): number {
  return (
    filters.sizes.length +
    filters.colors.length +
    filters.fabrics.length +
    filters.supportLevels.length
  );
}

const FilterSections: React.FC<FilterPanelProps> = ({ filters, onChange }) => {
  return (
    <div className="space-y-6">
      {/* Tamanho */}
      <div>
        <h4 className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase">
          Tamanho
        </h4>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() =>
                  onChange({ ...filters, sizes: toggleArrayItem(filters.sizes, size) })
                }
                className={`min-w-[40px] rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                    : 'border-[#EAE6DF] bg-white text-[#6E6E6E] hover:border-[#C5A059] hover:text-[#2B2B2B]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cor */}
      <div className="border-t border-[#F4F1EC] pt-5">
        <h4 className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase">
          Cor
        </h4>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((color) => {
            const active = filters.colors.includes(color.name);
            return (
              <button
                key={color.name}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    colors: toggleArrayItem(filters.colors, color.name),
                  })
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-all cursor-pointer ${
                  active
                    ? 'border-[#C5A059] bg-[#FAFAFA] font-semibold text-[#2B2B2B]'
                    : 'border-[#EAE6DF] bg-white text-[#6E6E6E] hover:border-[#C5A059]/60'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-[#D8D2C8]"
                  style={{ backgroundColor: color.hex }}
                />
                {color.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tecido */}
      <div className="border-t border-[#F4F1EC] pt-5">
        <h4 className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase">
          Tecido &amp; Acabamento
        </h4>
        <div className="space-y-2">
          {FABRICS.map((fabric) => {
            const active = filters.fabrics.includes(fabric);
            return (
              <label
                key={fabric}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#6E6E6E] hover:text-[#2B2B2B]"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...filters,
                      fabrics: toggleArrayItem(filters.fabrics, fabric),
                    })
                  }
                  className="h-4 w-4 rounded border-[#D8D2C8] accent-[#C5A059]"
                />
                <span className={active ? 'font-semibold text-[#2B2B2B]' : ''}>
                  {fabric}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Nível de Sustentação */}
      <div className="border-t border-[#F4F1EC] pt-5">
        <h4 className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase">
          Nível de Sustentação
        </h4>
        <div className="flex flex-wrap gap-2">
          {SUPPORT_LEVELS.map((level) => {
            const active = filters.supportLevels.includes(level);
            return (
              <button
                key={level}
                type="button"
                onClick={() =>
                  onChange({
                    ...filters,
                    supportLevels: toggleArrayItem(filters.supportLevels, level),
                  })
                }
                className={`rounded-[8px] border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#2B2B2B] font-semibold'
                    : 'border-[#EAE6DF] bg-white text-[#6E6E6E] hover:border-[#C5A059]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Barra superior da coleção (contagem, ordenação e filtros mobile).
 * Fica fora das colunas laterais para nunca ser comprimida/cortada.
 */
export const CollectionToolbar: React.FC<CollectionToolbarProps> = ({
  filters,
  onChange,
  totalResults,
  mobileOpen,
  setMobileOpen,
}) => {
  const activeCount = countActiveFilters(filters);

  const clearAll = () =>
    onChange({
      ...filters,
      sizes: [],
      colors: [],
      fabrics: [],
      supportLevels: [],
    });

  return (
    <div className="w-full min-w-0">
      <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DF] pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex items-center gap-2 rounded-[8px] border border-[#EAE6DF] bg-white px-3.5 py-2 text-xs font-medium text-[#2B2B2B] hover:border-[#C5A059] lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
            Filtros {activeCount > 0 && `(${activeCount})`}
          </button>
          <p className="text-xs text-[#6E6E6E]">
            Exibindo{' '}
            <span className="font-semibold text-[#2B2B2B]">{totalResults}</span>{' '}
            {totalResults === 1 ? 'peça' : 'peças'}
          </p>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#D91A1A] hover:underline cursor-pointer"
            >
              <X className="h-3 w-3" /> Limpar filtros ({activeCount})
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label htmlFor="sort-select" className="whitespace-nowrap text-xs text-[#6E6E6E]">
            Ordenar:
          </label>
          <select
            id="sort-select"
            value={filters.sortBy}
            onChange={(e) =>
              onChange({
                ...filters,
                sortBy: e.target.value as FilterState['sortBy'],
              })
            }
            className="max-w-full rounded-[8px] border border-[#EAE6DF] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
          >
            <option value="featured">Destaques</option>
            <option value="newest">Lançamentos</option>
            <option value="price-asc">Menor Preço</option>
            <option value="price-desc">Maior Preço</option>
          </select>
        </div>
      </div>

      {/* Mobile collapsible filters */}
      {mobileOpen && (
        <div className="mt-6 rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-5 lg:hidden animate-fade-in">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#2B2B2B] uppercase">
              Filtro Inteligente
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="text-xs text-[#6E6E6E] cursor-pointer"
            >
              Fechar
            </button>
          </div>
          <FilterSections filters={filters} onChange={onChange} />
        </div>
      )}
    </div>
  );
};

/** Sidebar desktop de filtros. */
export const SmartFilterBar: React.FC<FilterPanelProps> = ({ filters, onChange }) => {
  const activeCount = countActiveFilters(filters);

  const clearAll = () =>
    onChange({
      ...filters,
      sizes: [],
      colors: [],
      fabrics: [],
      supportLevels: [],
    });

  return (
    <aside className="hidden w-full min-w-0 lg:block">
      <div className="sticky top-24 w-full rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-5">
        <div className="mb-5 flex items-center justify-between border-b border-[#EAE6DF] pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#C5A059]" />
            Filtro Inteligente
          </span>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-[11px] font-medium text-[#D91A1A] hover:underline cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
        <FilterSections filters={filters} onChange={onChange} />
      </div>
    </aside>
  );
};
