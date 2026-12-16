import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  formatBRL,
  formatInstallment,
  FREE_SHIPPING_THRESHOLD,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    subtotal,
    discountAmount,
    shippingCost,
    totalWithShipping,
    pixTotal,
    remainingForFreeShipping,
    freeShippingProgress,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    appliedCoupon,
    couponLabel,
    applyCoupon,
    removeCoupon,
    cep,
    shippingQuote,
    shippingMethod,
    setShippingMethod,
    calculateCep,
  } = useStore();

  const [cepInput, setCepInput] = useState(cep);
  const [cepError, setCepError] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = calculateCep(cepInput);
    if (!ok) {
      setCepError('Informe um CEP válido com 8 dígitos.');
    } else {
      setCepError('');
    }
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  const formatCepInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2B2B2B]/40 backdrop-blur-[2px] animate-fade-in"
      onClick={() => setIsCartOpen(false)}
    >
      <aside
        aria-label="Sacola de compras"
        className="flex h-full w-full max-w-md flex-col bg-white shadow-[-12px_0_40px_rgba(43,43,43,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE6DF] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C5A059]" />
            <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              Sua Sacola
            </h2>
            <span className="rounded-full bg-[#FAFAFA] px-2.5 py-0.5 text-xs font-medium text-[#6E6E6E]">
              {cartCount} {cartCount === 1 ? 'item' : 'itens'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Fechar sacola"
            className="rounded-full p-1.5 text-[#6E6E6E] transition-colors hover:bg-[#FAFAFA] hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Golden Free Shipping Progress Bar */}
        <div className="border-b border-[#EAE6DF] bg-[#FAFAFA] px-6 py-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-[#2B2B2B]">
              <Truck className="h-4 w-4 text-[#C5A059]" />
              {remainingForFreeShipping === 0 && cart.length > 0 ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B2B2B]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A059]" />
                  Você conquistou Frete Grátis!
                </span>
              ) : (
                <span>
                  Faltam{' '}
                  <strong className="text-[#C5A059]">
                    {formatBRL(remainingForFreeShipping)}
                  </strong>{' '}
                  para Frete Grátis
                </span>
              )}
            </span>
            <span className="text-[10px] text-[#6E6E6E]">
              Meta {formatBRL(FREE_SHIPPING_THRESHOLD)}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE6DF]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D8BC82] to-[#C5A059] transition-all duration-500"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#EAE6DF] bg-[#FAFAFA] text-[#C5A059]">
                <ShoppingBag className="h-7 w-7 stroke-[1.4]" />
              </div>
              <p className="font-editorial text-2xl text-[#2B2B2B]">
                Sua sacola está vazia
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6E6E6E]">
                Explore nossas peças em renda Chantilly e conjuntos fitness de alta
                tecnologia.
              </p>
              <Link
                to="/colecao/lancamentos"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 rounded-[10px] bg-[#D91A1A] px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B81414]"
              >
                Descobrir Lançamentos
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-[10px] border border-[#EAE6DF] bg-white p-3"
                >
                  <Link
                    to={`/produto/${item.product.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-[8px] bg-[#FAFAFA]"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/produto/${item.product.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-editorial text-base font-medium text-[#2B2B2B] hover:text-[#C5A059]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
                          Tam: <strong className="text-[#2B2B2B]">{item.size}</strong>
                          <span className="mx-1.5">•</span>
                          {item.color.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remover ${item.product.name}`}
                        className="p-1 text-[#6E6E6E] hover:text-[#D91A1A] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[7px] border border-[#EAE6DF] bg-[#FAFAFA]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Diminuir quantidade"
                          className="px-2 py-1 text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold text-[#2B2B2B]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Aumentar quantidade"
                          className="px-2 py-1 text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#2B2B2B]">
                        {formatBRL(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon Box */}
              <div className="rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-3.5">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B2B2B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                      Cupom {appliedCoupon}
                      {couponLabel ? ` (${couponLabel})` : ''} ativo
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[11px] font-medium text-[#D91A1A] hover:underline cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCouponSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C5A059]" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Cupom (ex: ANNAJU10)"
                        className="w-full rounded-[8px] border border-[#EAE6DF] bg-white py-2 pl-8 pr-3 text-xs text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-[8px] border border-[#C5A059] bg-white px-3.5 text-xs font-semibold text-[#2B2B2B] hover:bg-[#C5A059] hover:text-white transition-colors cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </form>
                )}
                {couponMsg && !appliedCoupon && (
                  <p
                    className={`mt-1.5 text-[11px] ${
                      couponMsg.ok ? 'text-[#C5A059]' : 'text-[#D91A1A]'
                    }`}
                  >
                    {couponMsg.text}
                  </p>
                )}
              </div>

              {/* CEP Shipping Calculator */}
              <div className="rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-3.5">
                <form onSubmit={handleCepSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C5A059]" />
                    <input
                      type="text"
                      value={cepInput}
                      onChange={(e) => setCepInput(formatCepInput(e.target.value))}
                      placeholder="Calcular frete (CEP)"
                      className="w-full rounded-[8px] border border-[#EAE6DF] bg-white py-2 pl-8 pr-3 text-xs text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-[8px] bg-[#2B2B2B] px-3.5 text-xs font-semibold text-white hover:bg-[#C5A059] transition-colors cursor-pointer"
                  >
                    Calcular
                  </button>
                </form>
                {cepError && (
                  <p className="mt-1.5 text-[11px] text-[#D91A1A]">{cepError}</p>
                )}
                {shippingQuote && (
                  <div className="mt-3 space-y-2 border-t border-[#EAE6DF] pt-2.5 text-xs">
                    <p className="text-[11px] font-medium text-[#6E6E6E]">
                      Entrega para{' '}
                      <strong className="text-[#2B2B2B]">
                        {shippingQuote.cep} ({shippingQuote.regionLabel})
                      </strong>
                    </p>
                    <label className="flex cursor-pointer items-center justify-between rounded-[7px] border border-[#EAE6DF] bg-white px-3 py-2">
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="drawer-shipping"
                          checked={shippingMethod === 'standard'}
                          onChange={() => setShippingMethod('standard')}
                          className="accent-[#C5A059]"
                        />
                        <span>
                          <strong className="block text-[#2B2B2B]">Envio Padrão</strong>
                          <span className="text-[10px] text-[#6E6E6E]">
                            {shippingQuote.standardDays}
                          </span>
                        </span>
                      </span>
                      <span className="font-semibold text-[#2B2B2B]">
                        {remainingForFreeShipping === 0
                          ? 'Grátis'
                          : formatBRL(shippingQuote.standardPrice)}
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center justify-between rounded-[7px] border border-[#EAE6DF] bg-white px-3 py-2">
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="drawer-shipping"
                          checked={shippingMethod === 'express'}
                          onChange={() => setShippingMethod('express')}
                          className="accent-[#C5A059]"
                        />
                        <span>
                          <strong className="block text-[#2B2B2B]">Expressa</strong>
                          <span className="text-[10px] text-[#6E6E6E]">
                            {shippingQuote.expressDays}
                          </span>
                        </span>
                      </span>
                      <span className="font-semibold text-[#2B2B2B]">
                        {formatBRL(shippingQuote.expressPrice)}
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="border-t border-[#EAE6DF] bg-[#FAFAFA] px-6 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E6E6E]">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-medium text-[#C5A059]">
                  <span>Desconto {couponLabel ? `(${couponLabel})` : 'cupom'}</span>
                  <span>-{formatBRL(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6E6E]">
                <span>Frete estimado</span>
                <span>
                  {shippingCost === 0 ? (
                    <strong className="text-[#C5A059]">Grátis</strong>
                  ) : (
                    formatBRL(shippingCost)
                  )}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#EAE6DF] pt-2.5 text-sm font-semibold text-[#2B2B2B]">
                <span>Total</span>
                <div className="text-right">
                  <span className="text-base">{formatBRL(totalWithShipping)}</span>
                  <p className="text-[10px] font-normal text-[#6E6E6E]">
                    ou {formatInstallment(totalWithShipping)}
                  </p>
                  <p className="text-[11px] font-semibold text-[#C5A059]">
                    {formatBRL(pixTotal)} no Pix (5% OFF)
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/checkout');
              }}
              className="mt-4 w-full rounded-[10px] bg-[#D91A1A] py-3.5 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-[0_8px_20px_rgba(217,26,26,0.22)] transition-all hover:bg-[#B81414] cursor-pointer"
            >
              Finalizar Compra
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
