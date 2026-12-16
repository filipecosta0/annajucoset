import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import {
  calculateDiscountPct,
  formatBRL,
  formatInstallment,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Product, SizeOption } from '../types/store';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleFavorite, isFavorite } = useStore();
  const [selectedSize, setSelectedSize] = useState<SizeOption>(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [hovered, setHovered] = useState(false);

  const discountPct = calculateDiscountPct(product.price, product.originalPrice);
  const favorited = isFavorite(product.id);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, selectedSize, product.colors[0], 1, true);
  };

  return (
    <article
      className="group relative flex w-full min-w-0 flex-col rounded-[12px] border border-[#EAE6DF]/70 bg-white p-2.5 transition-all duration-300 hover:border-[#C5A059]/70 hover:shadow-[0_12px_32px_rgba(43,43,43,0.06)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image stage */}
      <Link
        to={`/produto/${product.slug}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-[9px] bg-[#FAFAFA]"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover object-center transition-all duration-500 ${
            hovered && secondaryImage !== primaryImage
              ? 'opacity-0 scale-105'
              : 'opacity-100 group-hover:scale-[1.03]'
          }`}
        />
        {secondaryImage !== primaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} detalhe`}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ${
              hovered ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {discountPct && (
            <span className="rounded-[6px] bg-[#D91A1A] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase shadow-sm">
              -{discountPct}%
            </span>
          )}
          {product.isNew && !discountPct && (
            <span className="rounded-[6px] border border-[#C5A059]/50 bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#2B2B2B] uppercase backdrop-blur-sm">
              Novidade
            </span>
          )}
        </div>

        {/* Favorite Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={favorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#2B2B2B] shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110 cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              favorited ? 'fill-[#D91A1A] text-[#D91A1A]' : 'text-[#6E6E6E]'
            }`}
          />
        </button>

        {/* Quick Size Selector + Add overlay on desktop hover */}
        <div
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="absolute inset-x-2.5 bottom-2.5 hidden rounded-[10px] border border-[#EAE6DF]/80 bg-white/95 p-2.5 backdrop-blur-md transition-all duration-300 lg:block lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-medium tracking-wider text-[#6E6E6E] uppercase">
              Tamanho
            </span>
            <div className="flex items-center gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[26px] rounded-[5px] px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    selectedSize === size
                      ? 'bg-[#2B2B2B] text-white'
                      : 'bg-[#FAFAFA] text-[#6E6E6E] hover:border-[#C5A059] hover:text-[#2B2B2B]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#D91A1A] py-2 text-[11px] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#B81414] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Adicionar à Sacola
          </button>
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex min-w-0 flex-1 flex-col justify-between px-1.5 pb-1.5 pt-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex min-w-0 items-center justify-between gap-2">
            <span className="min-w-0 truncate text-[10px] font-medium tracking-[0.1em] text-[#C5A059] uppercase">
              {product.fabric}
            </span>
            {/* Color swatches */}
            <div className="flex shrink-0 items-center gap-1">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="h-3 w-3 rounded-full border border-[#D8D2C8]"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <Link to={`/produto/${product.slug}`}>
            <h3 className="break-words font-editorial text-lg font-medium leading-snug text-[#2B2B2B] transition-colors group-hover:text-[#C5A059] sm:text-[19px]">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-2.5 min-w-0">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm font-semibold text-[#2B2B2B] sm:text-base">
              {formatBRL(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#6E6E6E] line-through">
                {formatBRL(product.originalPrice)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
            ou {formatInstallment(product.price, product.maxInstallments ?? 6)}
          </p>

          {/* Mobile quick add bar */}
          <div className="mt-2.5 flex min-w-0 items-center gap-1.5 lg:hidden">
            <select
              aria-label={`Selecionar tamanho de ${product.name}`}
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value as SizeOption)}
              className="min-w-0 flex-1 basis-0 rounded-[7px] border border-[#EAE6DF] bg-[#FAFAFA] px-1.5 py-1.5 text-[11px] font-semibold text-[#2B2B2B]"
            >
              {product.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex min-w-0 flex-1 basis-0 items-center justify-center gap-1 rounded-[7px] bg-[#D91A1A] px-1 py-1.5 text-[10px] font-semibold tracking-normal text-white uppercase sm:tracking-wider"
            >
              <ShoppingBag className="h-3 w-3 max-[359px]:hidden" />
              Sacola
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
