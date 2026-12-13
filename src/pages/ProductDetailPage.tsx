import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SizeGuideModal } from '../components/SizeGuideModal';
import {
  calculateDiscountPct,
  calculateShippingByCep,
  formatBRL,
  formatInstallment,
  PIX_DISCOUNT_RATE,
  PRODUCTS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Product, ProductColor, ShippingQuote, SizeOption } from '../types/store';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const product = useMemo(
    () => PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0],
    [slug]
  );

  return <ProductDetailView key={product.id} product={product} />;
};

const ProductDetailView: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, toggleFavorite, isFavorite } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState<SizeOption>(
    product.sizes.includes('M') ? 'M' : product.sizes[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<'desc' | 'comp' | 'care'>('desc');
  const [cepInput, setCepInput] = useState('');
  const [cepQuote, setCepQuote] = useState<ShippingQuote | null>(null);
  const [cepErr, setCepErr] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const discountPct = calculateDiscountPct(product.price, product.originalPrice);
  const pixPrice = product.price * (1 - PIX_DISCOUNT_RATE);
  const favorited = isFavorite(product.id);

  const buyTogetherProducts = useMemo(
    () =>
      product.buyTogetherIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [product.buyTogetherIds]
  );

  const primaryCompanion = buyTogetherProducts[0];
  const bundlePrice = primaryCompanion ? product.price + primaryCompanion.price : 0;

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          p.id !== product.id &&
          p.categories.some((c) => product.categories.includes(c))
      ).slice(0, 4),
    [product]
  );

  const handleCepCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const quote = calculateShippingByCep(cepInput);
    if (!quote) {
      setCepErr('Informe um CEP válido (8 dígitos).');
      setCepQuote(null);
    } else {
      setCepErr('');
      setCepQuote(quote);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#6E6E6E]">
        <Link to="/" className="hover:text-[#2B2B2B]">
          Início
        </Link>
        <span>/</span>
        <Link
          to={`/colecao/${product.categories[0]}`}
          className="capitalize hover:text-[#2B2B2B]"
        >
          {product.categories[0].replace('-', ' ')}
        </Link>
        <span>/</span>
        <span className="font-medium text-[#C5A059]">{product.name}</span>
      </nav>

      {/* Main 2-column PDP Grid */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: High-Res Gallery */}
        <div className="lg:col-span-7">
          <div className="grid gap-3.5 sm:grid-cols-12">
            {/* Thumbnails */}
            <div className="order-2 flex gap-2.5 overflow-x-auto sm:order-1 sm:col-span-2 sm:flex-col">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-[8px] border bg-[#FAFAFA] transition-all sm:w-full cursor-pointer ${
                    selectedImage === idx
                      ? 'border-[#C5A059] ring-1 ring-[#C5A059]/40'
                      : 'border-[#EAE6DF] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} foto ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Main Hero Image */}
            <div className="group relative order-1 overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] sm:order-2 sm:col-span-10">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {discountPct && (
                <span className="absolute left-4 top-4 rounded-[6px] bg-[#D91A1A] px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase">
                  -{discountPct}% OFF
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.18em] text-[#C5A059] uppercase">
              {product.fabric} • Sustentação {product.supportLevel}
            </span>
            <span className="text-[11px] text-[#6E6E6E]">SKU {product.sku}</span>
          </div>

          <h1 className="font-editorial mt-2 text-3xl font-medium leading-tight text-[#2B2B2B] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-1.5 text-sm text-[#6E6E6E]">{product.shortTagline}</p>

          {/* Champagne Gold Star Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-0.5 text-[#C5A059]">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-[#C5A059]" />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#2B2B2B]">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-[#6E6E6E]">
              ({product.reviewCount} avaliações)
            </span>
          </div>

          {/* Pricing Block */}
          <div className="mt-5 rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-4">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-[#2B2B2B] sm:text-3xl">
                {formatBRL(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#6E6E6E] line-through">
                  {formatBRL(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#6E6E6E]">
              ou <strong className="text-[#2B2B2B]">{formatInstallment(product.price)}</strong>
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5A059]">
              <Sparkles className="h-3.5 w-3.5" />
              {formatBRL(pixPrice)} à vista no Pix (5% de desconto)
            </p>
          </div>

          {/* Color Selector */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold tracking-wider text-[#2B2B2B] uppercase">
                Cor: <span className="font-normal text-[#6E6E6E]">{selectedColor.name}</span>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              {product.colors.map((color) => {
                const active = selectedColor.name === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color.name}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all cursor-pointer ${
                      active ? 'border-[#C5A059] scale-105' : 'border-[#EAE6DF]'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-[#D8D2C8]"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector + Guia de Medidas */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold tracking-wider text-[#2B2B2B] uppercase">
                Tamanho:{' '}
                <span className="font-normal text-[#6E6E6E]">{selectedSize}</span>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 font-medium text-[#C5A059] hover:underline cursor-pointer"
              >
                <Ruler className="h-3.5 w-3.5" />
                Guia de Medidas Interativo
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[52px] rounded-[9px] border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-[#2B2B2B] bg-[#2B2B2B] text-white'
                        : 'border-[#EAE6DF] bg-white text-[#2B2B2B] hover:border-[#C5A059]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Bag CTA */}
          <div className="mt-7 flex items-center gap-3">
            <div className="inline-flex items-center rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuir quantidade"
                className="px-3 py-2 text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[28px] text-center text-sm font-semibold text-[#2B2B2B]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar quantidade"
                className="px-3 py-2 text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(product, selectedSize, selectedColor, quantity, true)
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#D91A1A] py-3.5 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-[0_8px_22px_rgba(217,26,26,0.22)] transition-all hover:bg-[#B81414] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              Adicionar à Sacola
            </button>

            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label="Salvar nos favoritos"
              className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#EAE6DF] bg-white transition-colors hover:border-[#C5A059] cursor-pointer"
            >
              <Heart
                className={`h-5 w-5 ${
                  favorited ? 'fill-[#D91A1A] text-[#D91A1A]' : 'text-[#6E6E6E]'
                }`}
              />
            </button>
          </div>

          {/* Inline CEP Shipping Calculator */}
          <div className="mt-6 rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-4">
            <form onSubmit={handleCepCheck} className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C5A059]" />
                <input
                  type="text"
                  value={cepInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
                    setCepInput(
                      digits.length <= 5
                        ? digits
                        : `${digits.slice(0, 5)}-${digits.slice(5)}`
                    );
                  }}
                  placeholder="Calcular frete e prazo (CEP)"
                  className="w-full rounded-[8px] border border-[#EAE6DF] bg-white py-2.5 pl-9 pr-3 text-xs text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-[8px] bg-[#2B2B2B] px-4 text-xs font-semibold text-white hover:bg-[#C5A059] transition-colors cursor-pointer"
              >
                OK
              </button>
            </form>
            {cepErr && <p className="mt-1.5 text-[11px] text-[#D91A1A]">{cepErr}</p>}
            {cepQuote && (
              <div className="mt-3 space-y-1.5 border-t border-[#EAE6DF] pt-2.5 text-xs text-[#6E6E6E]">
                <p className="font-medium text-[#2B2B2B]">
                  {cepQuote.regionLabel} ({cepQuote.cep}):
                </p>
                <div className="flex justify-between">
                  <span>Envio Padrão ({cepQuote.standardDays})</span>
                  <strong className="text-[#2B2B2B]">
                    {product.price >= 299.9
                      ? 'Grátis'
                      : formatBRL(cepQuote.standardPrice)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Entrega Expressa ({cepQuote.expressDays})</span>
                  <strong className="text-[#2B2B2B]">
                    {formatBRL(cepQuote.expressPrice)}
                  </strong>
                </div>
              </div>
            )}
          </div>

          {/* Trust micro-badges */}
          <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-[#6E6E6E]">
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-[#C5A059]" /> 1ª Troca Grátis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#C5A059]" /> Envio em 24h úteis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" /> Compra Segura
            </span>
          </div>

          {/* Detailed Composition & Description Tabs */}
          <div className="mt-7 border-t border-[#EAE6DF] pt-6">
            <div className="flex gap-5 border-b border-[#EAE6DF]">
              {[
                { key: 'desc', label: 'Detalhes' },
                { key: 'comp', label: 'Composição do Tecido' },
                { key: 'care', label: 'Cuidados' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveInfoTab(t.key as 'desc' | 'comp' | 'care')}
                  className={`border-b-2 pb-2.5 text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                    activeInfoTab === t.key
                      ? 'border-[#C5A059] text-[#2B2B2B]'
                      : 'border-transparent text-[#6E6E6E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-xs leading-relaxed text-[#6E6E6E] sm:text-sm">
              {activeInfoTab === 'desc' && (
                <div>
                  <p>{product.description}</p>
                  <ul className="mt-3 space-y-1.5">
                    {product.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-[#2B2B2B]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeInfoTab === 'comp' && (
                <ul className="space-y-2">
                  {product.composition.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C5A059]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeInfoTab === 'care' && (
                <ul className="space-y-2">
                  {product.care.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#C5A059]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Compre Junto (Complete o Look) */}
      {primaryCompanion && (
        <section className="mt-16 rounded-[12px] border border-[#C5A059]/40 bg-[#FAFAFA] p-6 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
                Curadoria Combinada
              </span>
              <h2 className="font-editorial mt-1 text-2xl font-medium text-[#2B2B2B] sm:text-3xl">
                Compre Junto &amp; Complete o Look
              </h2>
            </div>
            <p className="text-xs text-[#6E6E6E]">
              Combinação perfeita para garantir Frete Grátis acima de R$ 299,90
            </p>
          </div>

          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="flex items-center gap-4 md:col-span-4">
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-28 w-24 rounded-[9px] border border-[#EAE6DF] bg-white object-cover"
              />
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-[#C5A059] uppercase">
                  Você está vendo
                </p>
                <p className="font-editorial text-lg font-medium text-[#2B2B2B]">
                  {product.name}
                </p>
                <p className="text-xs font-semibold text-[#2B2B2B]">
                  {formatBRL(product.price)}
                </p>
              </div>
            </div>

            <div className="flex justify-center md:col-span-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A059] bg-white font-editorial text-lg text-[#C5A059]">
                +
              </span>
            </div>

            <div className="flex items-center gap-4 md:col-span-4">
              <Link to={`/produto/${primaryCompanion.slug}`}>
                <img
                  src={primaryCompanion.images[0]}
                  alt={primaryCompanion.name}
                  className="h-28 w-24 rounded-[9px] border border-[#EAE6DF] bg-white object-cover"
                />
              </Link>
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-[#C5A059] uppercase">
                  Combina perfeitamente
                </p>
                <Link
                  to={`/produto/${primaryCompanion.slug}`}
                  className="font-editorial text-lg font-medium text-[#2B2B2B] hover:text-[#C5A059]"
                >
                  {primaryCompanion.name}
                </Link>
                <p className="text-xs font-semibold text-[#2B2B2B]">
                  {formatBRL(primaryCompanion.price)}
                </p>
              </div>
            </div>

            <div className="border-t border-[#EAE6DF] pt-4 md:col-span-3 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              <p className="text-xs text-[#6E6E6E]">Leve os 2 por</p>
              <p className="text-xl font-semibold text-[#2B2B2B]">
                {formatBRL(bundlePrice)}
              </p>
              <p className="text-[11px] text-[#C5A059]">
                ou {formatInstallment(bundlePrice)}
              </p>
              <button
                type="button"
                onClick={() => {
                  addToCart(product, selectedSize, selectedColor, 1, false);
                  addToCart(
                    primaryCompanion,
                    primaryCompanion.sizes.includes('M')
                      ? 'M'
                      : primaryCompanion.sizes[0],
                    primaryCompanion.colors[0],
                    1,
                    true
                  );
                }}
                className="mt-3 w-full rounded-[9px] bg-[#D91A1A] py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase hover:bg-[#B81414] cursor-pointer"
              >
                Adicionar os 2 à Sacola
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      {product.reviews.length > 0 && (
        <section className="mt-16 border-t border-[#EAE6DF] pt-12">
          <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B] sm:text-3xl">
            Avaliações de Clientes
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#C5A059]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#C5A059]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#6E6E6E]">{rev.date}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#2B2B2B]">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <p className="mt-3 text-[11px] text-[#6E6E6E]">
                  <strong className="text-[#2B2B2B]">{rev.author}</strong> • {rev.city}{' '}
                  • Comprou tamanho {rev.sizeBought}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#EAE6DF] pt-12">
          <h2 className="font-editorial mb-6 text-2xl font-medium text-[#2B2B2B] sm:text-3xl">
            Você também pode amar
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        defaultTab={
          product.categories.includes('moda-esportiva') ? 'fitness' : 'intimates'
        }
        onSelectSize={(size) => {
          if (product.sizes.includes(size)) setSelectedSize(size);
        }}
      />
    </main>
  );
};
