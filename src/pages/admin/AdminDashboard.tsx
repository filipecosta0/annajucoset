import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Barcode,
  CalendarDays,
  Clock,
  CreditCard,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  QrCode,
  Receipt,
  Search,
  TrendingUp,
  Truck,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { useStore } from '../../context/StoreContext';
import { formatBRL } from '../../data/catalog';
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  buildDemoOrders,
  formatCep,
  formatCpf,
  formatInstallmentLabel,
  formatOrderDateTime,
  formatOrderNumber,
  formatPhone,
  isInstallmentPurchase,
  normalizeOrder,
  normalizeSearchText,
  onlyDigits,
  whatsappLink,
  type DashboardOrder,
} from '../../lib/orders';
import type { PaymentMethod, PaymentStatus } from '../../types/store';
import { fieldClass, labelClass } from './ui';

type PeriodOption = '7d' | '30d' | '90d' | 'all';

const PERIOD_OPTIONS: { value: PeriodOption; label: string; days: number | null }[] = [
  { value: '7d', label: 'Últimos 7 dias', days: 7 },
  { value: '30d', label: 'Últimos 30 dias', days: 30 },
  { value: '90d', label: 'Últimos 90 dias', days: 90 },
  { value: 'all', label: 'Todo o período', days: null },
];

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const STATUS_STYLES: Record<PaymentStatus, { badge: string; dot: string }> = {
  approved: { badge: 'border-emerald-200 bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending: { badge: 'border-amber-200 bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  refused: { badge: 'border-red-200 bg-red-50 text-red-700', dot: 'bg-red-500' },
};

const TONES = {
  crimson: { box: 'bg-[#C81E1E]/10 text-[#C81E1E]', bar: 'bg-[#C81E1E]' },
  gold: { box: 'bg-[#C5A059]/15 text-[#9A7736]', bar: 'bg-[#C5A059]' },
  charcoal: { box: 'bg-[#2B2B2B]/5 text-[#2B2B2B]', bar: 'bg-[#2B2B2B]' },
  emerald: { box: 'bg-emerald-50 text-emerald-700', bar: 'bg-emerald-500' },
} as const;

function StatusBadge({ status }: { status: PaymentStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

function MethodIcon({
  method,
  className = 'h-3.5 w-3.5 text-[#C5A059]',
}: {
  method: PaymentMethod;
  className?: string;
}) {
  if (method === 'pix') return <QrCode className={className} />;
  if (method === 'credit') return <CreditCard className={className} />;
  return <Barcode className={className} />;
}

function customerInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
  return `${first}${last}`.toUpperCase();
}

function WhatsAppAction({
  order,
  full = false,
  label = 'WhatsApp',
}: {
  order: DashboardOrder;
  full?: boolean;
  label?: string;
}) {
  const firstName = order.customer.fullName.split(' ')[0] || 'cliente';
  const link = whatsappLink(
    order.customer.phone,
    `Olá, ${firstName}! Aqui é da Annaju Closet. Estou entrando em contato sobre o seu pedido ${formatOrderNumber(order.id)}.`
  );

  if (!link) {
    return (
      <span
        className={
          full
            ? 'flex w-full items-center justify-center rounded-[10px] border border-[#EAE6DF] px-4 py-2.5 text-xs text-[#9A948A]'
            : 'text-[11px] text-[#9A948A]'
        }
      >
        Sem WhatsApp
      </span>
    );
  }

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chamar ${order.customer.fullName} no WhatsApp`}
      onClick={(event) => event.stopPropagation()}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 font-semibold text-emerald-700 transition-colors hover:border-emerald-300 hover:bg-emerald-100 ${
        full ? 'w-full rounded-[10px] px-4 py-2.5 text-xs' : 'px-2.5 py-1 text-[10px]'
      }`}
    >
      <MessageCircle className={full ? 'h-4 w-4' : 'h-3 w-3'} />
      {label}
    </a>
  );
}

function CustomerInfo({ order }: { order: DashboardOrder }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C5A059]/12 text-xs font-bold text-[#8A6A2F]">
        {customerInitials(order.customer.fullName)}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold leading-snug text-[#2B2B2B]">
          {order.customer.fullName}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#6E6E6E]">
          <Mail className="h-3 w-3 shrink-0 text-[#B7A27A]" />
          <span className="break-all">{order.customer.email || 'E-mail não informado'}</span>
        </p>
        <p className="mt-0.5 text-[11px] text-[#6E6E6E]">CPF {formatCpf(order.customer.cpf)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E6E]">
            <Phone className="h-3 w-3 text-[#B7A27A]" />
            {formatPhone(order.customer.phone)}
          </span>
          <WhatsAppAction order={order} />
        </div>
      </div>
    </div>
  );
}

function OrderItemsList({ order, limit }: { order: DashboardOrder; limit?: number }) {
  if (order.items.length === 0) {
    return <span className="text-xs text-[#6E6E6E]">—</span>;
  }
  const items = typeof limit === 'number' ? order.items.slice(0, limit) : order.items;
  const remaining = order.items.length - items.length;

  return (
    <div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2">
            <img
              src={item.product.images[0]}
              alt=""
              className="mt-0.5 h-9 w-8 shrink-0 rounded-[5px] border border-[#EAE6DF] bg-[#FAFAFA] object-cover"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium leading-snug text-[#2B2B2B]">
                <span className="font-semibold text-[#C81E1E]">{item.quantity}×</span>{' '}
                {item.product.name}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
                Tam. {item.size} · {item.color.name}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <p className="mt-1.5 pl-10 text-[11px] font-semibold text-[#A8843C]">
          + {remaining} {remaining === 1 ? 'item' : 'itens'}
        </p>
      )}
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: string;
  helper: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: keyof typeof TONES;
}

function KpiCard({ label, value, helper, icon: Icon, tone }: KpiCardProps) {
  const palette = TONES[tone];
  return (
    <article className="relative overflow-hidden rounded-[14px] border border-[#EAE6DF] bg-white p-5 shadow-[0_8px_30px_rgba(43,43,43,0.04)] sm:p-6">
      <span className={`absolute inset-y-0 left-0 w-1 ${palette.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <p className="pt-1 text-[11px] font-semibold tracking-[0.14em] text-[#6E6E6E] uppercase">
          {label}
        </p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] ${palette.box}`}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-[26px] leading-none font-bold tracking-tight text-[#2B2B2B] tabular-nums sm:text-[28px]">
        {value}
      </p>
      <p className="mt-2 text-xs text-[#6E6E6E]">{helper}</p>
    </article>
  );
}

function FilterPill({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
        active
          ? 'border-[#C81E1E] bg-[#C81E1E] text-white'
          : 'border-[#EAE6DF] bg-white text-[#6E6E6E] hover:border-[#C5A059] hover:text-[#2B2B2B]'
      }`}
    >
      {children}
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
          active ? 'bg-white/20 text-white' : 'bg-[#FAFAFA] text-[#6E6E6E]'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function OrderDetailDrawer({
  order,
  onClose,
}: {
  order: DashboardOrder;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const address = order.address;
  const itemCount = order.items.reduce((acc, item) => acc + item.quantity, 0);
  const pixDiscount =
    order.paymentMethod === 'pix'
      ? Math.max(
          0,
          Math.round(
            (order.subtotal - order.discountAmount + order.shippingCost - order.total) * 100
          ) / 100
        )
      : 0;
  const shippingLabel = order.shippingMethod
    ? order.shippingMethod === 'express'
      ? 'Entrega expressa'
      : 'Envio padrão'
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      <div
        className="absolute inset-0 bg-[#2B2B2B]/45 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl animate-slide-in-right">
        <div className="h-1 shrink-0 bg-gradient-to-r from-[#C81E1E] via-[#C81E1E] to-[#C5A059]" />

        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#EAE6DF] px-5 py-5 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
              Detalhes do Pedido
            </p>
            <h2
              id="order-drawer-title"
              className="font-editorial mt-1 text-3xl font-medium text-[#2B2B2B] tabular-nums"
            >
              {formatOrderNumber(order.id)}
            </h2>
            <p className="mt-1 text-xs text-[#6E6E6E]">
              Realizado em {formatOrderDateTime(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do pedido"
            className="rounded-full border border-[#EAE6DF] p-2 text-[#6E6E6E] transition hover:border-[#C5A059] hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-6">
          {/* Status & payment */}
          <section className="rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#EAE6DF] bg-white text-[#C5A059]">
                  <MethodIcon method={order.paymentMethod} className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#2B2B2B]">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </p>
                  <p className="text-[11px] text-[#6E6E6E]">
                    {isInstallmentPurchase(order)
                      ? `Compra parcelada em ${order.installments}x`
                      : 'Compra à vista'}
                  </p>
                </div>
              </div>
              <StatusBadge status={order.paymentStatus} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EAE6DF] pt-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9A948A] uppercase">
                  Parcelamento
                </p>
                <p className="mt-1 text-sm font-semibold text-[#2B2B2B]">
                  {isInstallmentPurchase(order) ? formatInstallmentLabel(order) : 'À vista'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9A948A] uppercase">
                  Total do pedido
                </p>
                <p className="mt-1 text-lg font-bold text-[#C81E1E] tabular-nums">
                  {formatBRL(order.total)}
                </p>
              </div>
            </div>
            {isInstallmentPurchase(order) && (
              <p className="mt-3 rounded-[8px] border border-[#EAE6DF] bg-white px-3 py-2 text-[11px] text-[#6E6E6E]">
                {order.installments} parcelas de {formatBRL(order.installmentValue)} sem juros
              </p>
            )}
          </section>

          {/* Customer */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#6E6E6E] uppercase">
              <User className="h-3.5 w-3.5 text-[#C5A059]" />
              Dados da Cliente
            </h3>
            <div className="mt-3 rounded-[12px] border border-[#EAE6DF] bg-white p-4">
              <dl className="grid gap-x-4 gap-y-3 text-xs sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-semibold tracking-[0.12em] text-[#9A948A] uppercase">
                    Nome completo
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#2B2B2B]">
                    {order.customer.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold tracking-[0.12em] text-[#9A948A] uppercase">
                    CPF
                  </dt>
                  <dd className="mt-1 font-medium text-[#2B2B2B]">
                    {formatCpf(order.customer.cpf)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold tracking-[0.12em] text-[#9A948A] uppercase">
                    Telefone / WhatsApp
                  </dt>
                  <dd className="mt-1 font-medium text-[#2B2B2B]">
                    {formatPhone(order.customer.phone)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[10px] font-semibold tracking-[0.12em] text-[#9A948A] uppercase">
                    E-mail
                  </dt>
                  <dd className="mt-1 font-medium break-all text-[#2B2B2B]">
                    {order.customer.email || 'Não informado'}
                  </dd>
                </div>
              </dl>
              <div className="mt-4">
                <WhatsAppAction order={order} full label="Chamar no WhatsApp" />
              </div>
            </div>
          </section>

          {/* Delivery address */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#6E6E6E] uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#C5A059]" />
              Endereço de Entrega
            </h3>
            <div className="mt-3 rounded-[12px] border border-[#EAE6DF] bg-white p-4 text-xs">
              {address ? (
                <address className="leading-relaxed text-[#2B2B2B] not-italic">
                  <p className="font-semibold">
                    {address.street}, {address.number}
                    {address.complement ? ` — ${address.complement}` : ''}
                  </p>
                  {address.neighborhood && <p className="text-[#6E6E6E]">{address.neighborhood}</p>}
                  <p className="text-[#6E6E6E]">
                    {address.city} / {address.state}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DF] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-semibold text-[#2B2B2B]">
                    CEP {formatCep(order.cep || address.cep)}
                  </p>
                </address>
              ) : (
                <p className="leading-relaxed text-[#6E6E6E]">
                  Endereço completo não disponível neste registro. CEP informado:{' '}
                  <strong className="text-[#2B2B2B]">{formatCep(order.cep)}</strong>
                </p>
              )}
              <p className="mt-3 flex items-center gap-1.5 border-t border-[#F1EDE6] pt-3 text-[11px] text-[#6E6E6E]">
                <Truck className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
                {shippingLabel ? `${shippingLabel} · ` : ''}
                {order.shippingCost === 0 ? 'Frete grátis' : `Frete ${formatBRL(order.shippingCost)}`}
              </p>
            </div>
          </section>

          {/* Items */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#6E6E6E] uppercase">
              <Package className="h-3.5 w-3.5 text-[#C5A059]" />
              Itens do Pedido
              <span className="ml-auto rounded-full border border-[#EAE6DF] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-semibold tracking-normal text-[#6E6E6E] normal-case">
                {itemCount} {itemCount === 1 ? 'peça' : 'peças'}
              </span>
            </h3>
            <ul className="mt-3 space-y-3">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-[12px] border border-[#EAE6DF] bg-white p-3"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="h-16 w-14 shrink-0 rounded-[7px] border border-[#EAE6DF] bg-[#FAFAFA] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-lg leading-tight font-medium text-[#2B2B2B]">
                      {item.product.name}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#6E6E6E]">
                      <span className="rounded-full border border-[#EAE6DF] bg-[#FAFAFA] px-2 py-0.5 font-semibold text-[#2B2B2B]">
                        Tam. {item.size}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-[#D8D2C8]"
                          style={{ backgroundColor: item.color.hex }}
                        />
                        {item.color.name}
                      </span>
                      <span>Qtd. {item.quantity}</span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-[#2B2B2B] tabular-nums">
                      {formatBRL(item.product.price * item.quantity)}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-[#6E6E6E]">
                        {formatBRL(item.product.price)} cada
                      </p>
                    )}
                  </div>
                </li>
              ))}
              {order.items.length === 0 && (
                <li className="rounded-[12px] border border-dashed border-[#EAE6DF] p-4 text-center text-xs text-[#6E6E6E]">
                  Nenhum item registrado.
                </li>
              )}
            </ul>
          </section>

          {/* Financial summary */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#6E6E6E] uppercase">
              <Receipt className="h-3.5 w-3.5 text-[#C5A059]" />
              Resumo Financeiro
            </h3>
            <div className="mt-3 rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-4 text-xs">
              <div className="space-y-2.5">
                <div className="flex justify-between gap-3 text-[#6E6E6E]">
                  <span>
                    Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
                  </span>
                  <span className="font-medium text-[#2B2B2B] tabular-nums">
                    {formatBRL(order.subtotal)}
                  </span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between gap-3 text-[#A8843C]">
                    <span>
                      Desconto
                      {order.couponCode ? ` · Cupom ${order.couponCode}` : ' aplicado'}
                    </span>
                    <span className="font-semibold tabular-nums">
                      -{formatBRL(order.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-3 text-[#6E6E6E]">
                  <span>Frete</span>
                  {order.shippingCost === 0 ? (
                    <span className="font-semibold text-emerald-700">Grátis</span>
                  ) : (
                    <span className="font-medium text-[#2B2B2B] tabular-nums">
                      {formatBRL(order.shippingCost)}
                    </span>
                  )}
                </div>
                {pixDiscount > 0 && (
                  <div className="flex justify-between gap-3 text-[#A8843C]">
                    <span>Desconto Pix (5%)</span>
                    <span className="font-semibold tabular-nums">
                      -{formatBRL(pixDiscount)}
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[#EAE6DF] pt-3">
                <span className="text-sm font-semibold text-[#2B2B2B]">Total do pedido</span>
                <span className="text-xl font-bold text-[#2B2B2B] tabular-nums">
                  {formatBRL(order.total)}
                </span>
              </div>
              {isInstallmentPurchase(order) && (
                <p className="mt-2 text-right text-[11px] text-[#6E6E6E]">
                  {order.installments}x de {formatBRL(order.installmentValue)} sem juros
                </p>
              )}
            </div>
          </section>
        </div>

        <footer className="shrink-0 border-t border-[#EAE6DF] bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-[10px] border border-[#EAE6DF] bg-white px-4 py-3 text-xs font-semibold tracking-[0.1em] text-[#2B2B2B] uppercase transition hover:border-[#C5A059] cursor-pointer"
          >
            Fechar detalhes
          </button>
        </footer>
      </aside>
    </div>
  );
}

export const AdminDashboard: React.FC = () => {
  const { orders } = useStore();
  const { products } = useCatalog();

  const [period, setPeriod] = useState<PeriodOption>('30d');
  const [referenceTime] = useState(() => Date.now());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [selectedOrder, setSelectedOrder] = useState<DashboardOrder | null>(null);

  const closeDrawer = useCallback(() => setSelectedOrder(null), []);

  const usingDemo = orders.length === 0;

  const allOrders = useMemo(() => {
    const source = usingDemo ? buildDemoOrders(products) : orders.map(normalizeOrder);
    return [...source].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, products, usingDemo]);

  const periodDays = PERIOD_OPTIONS.find((option) => option.value === period)?.days ?? null;

  const periodOrders = useMemo(() => {
    if (periodDays === null) return allOrders;
    const cutoff = referenceTime - periodDays * DAY_IN_MS;
    return allOrders.filter((order) => {
      const time = new Date(order.createdAt).getTime();
      return Number.isFinite(time) && time >= cutoff;
    });
  }, [allOrders, periodDays, referenceTime]);

  const searchTerm = normalizeSearchText(search).replace(/^#+/, '');

  const matchesSearch = useCallback(
    (order: DashboardOrder) => {
      if (!searchTerm) return true;
      const name = normalizeSearchText(order.customer.fullName);
      const email = normalizeSearchText(order.customer.email);
      const orderNumber = normalizeSearchText(order.id);
      if (name.includes(searchTerm) || email.includes(searchTerm) || orderNumber.includes(searchTerm)) {
        return true;
      }
      const digits = onlyDigits(searchTerm);
      if (digits.length < 2) return false;
      return (
        onlyDigits(order.customer.cpf).includes(digits) || onlyDigits(order.id).includes(digits)
      );
    },
    [searchTerm]
  );

  const visibleOrders = useMemo(
    () =>
      periodOrders.filter(
        (order) =>
          matchesSearch(order) &&
          (statusFilter === 'all' || order.paymentStatus === statusFilter) &&
          (methodFilter === 'all' || order.paymentMethod === methodFilter)
      ),
    [periodOrders, matchesSearch, statusFilter, methodFilter]
  );

  const statusCounts = useMemo(() => {
    const base = periodOrders.filter(
      (order) =>
        matchesSearch(order) && (methodFilter === 'all' || order.paymentMethod === methodFilter)
    );
    const counts: Record<'all' | PaymentStatus, number> = {
      all: base.length,
      approved: 0,
      pending: 0,
      refused: 0,
    };
    for (const order of base) counts[order.paymentStatus] += 1;
    return counts;
  }, [periodOrders, matchesSearch, methodFilter]);

  const methodCounts = useMemo(() => {
    const base = periodOrders.filter(
      (order) =>
        matchesSearch(order) && (statusFilter === 'all' || order.paymentStatus === statusFilter)
    );
    const counts: Record<'all' | PaymentMethod, number> = {
      all: base.length,
      pix: 0,
      credit: 0,
      boleto: 0,
    };
    for (const order of base) counts[order.paymentMethod] += 1;
    return counts;
  }, [periodOrders, matchesSearch, statusFilter]);

  const kpis = useMemo(() => {
    const approved = periodOrders.filter((order) => order.paymentStatus === 'approved');
    const pending = periodOrders.filter((order) => order.paymentStatus === 'pending').length;
    const refused = periodOrders.filter((order) => order.paymentStatus === 'refused').length;
    const revenue = approved.reduce((acc, order) => acc + order.total, 0);
    const averageTicket = approved.length > 0 ? revenue / approved.length : 0;
    const approvalRate = periodOrders.length > 0 ? (approved.length / periodOrders.length) * 100 : 0;
    return {
      approvedCount: approved.length,
      pendingCount: pending,
      refusedCount: refused,
      totalCount: periodOrders.length,
      revenue,
      averageTicket,
      approvalRate,
    };
  }, [periodOrders]);

  const approvalRateLabel = `${kpis.approvalRate.toLocaleString('pt-BR', {
    maximumFractionDigits: 1,
  })}%`;

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'all' || methodFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setMethodFilter('all');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
            Gestão Comercial
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-medium text-[#2B2B2B] sm:text-4xl">
            Dashboard de Vendas e Pedidos
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6E6E6E]">
            Acompanhe faturamento, pagamentos e os dados completos de cada cliente em um só lugar.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-[12px] border border-[#EAE6DF] bg-white px-4 py-2.5 shadow-[0_8px_30px_rgba(43,43,43,0.04)] lg:self-auto">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#C5A059]" />
          <div>
            <label
              htmlFor="dashboard-period"
              className="block text-[10px] font-semibold tracking-[0.14em] text-[#6E6E6E] uppercase"
            >
              Período
            </label>
            <select
              id="dashboard-period"
              value={period}
              onChange={(event) => setPeriod(event.target.value as PeriodOption)}
              className="mt-0.5 cursor-pointer bg-transparent pr-1 text-sm font-semibold text-[#2B2B2B] outline-none"
            >
              {PERIOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {usingDemo && (
        <div className="flex items-start gap-3 rounded-[12px] border border-[#C5A059]/40 bg-[#FBF7EF] px-4 py-3.5 text-xs leading-relaxed text-[#5C4A2A]">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C5A059]/15 text-[#9A7736]">
            <Clock className="h-3.5 w-3.5" />
          </span>
          <p>
            <strong className="font-semibold">Exibindo pedidos de demonstração.</strong> Os dados
            abaixo são ilustrativos para você conhecer o painel. Assim que a primeira compra for
            finalizada no checkout, o dashboard passa a mostrar automaticamente os pedidos reais
            deste navegador.
          </p>
        </div>
      )}

      {/* KPI cards */}
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Indicadores do período"
      >
        <KpiCard
          label="Faturamento Total"
          value={formatBRL(kpis.revenue)}
          helper={
            kpis.approvedCount > 0
              ? `${kpis.approvedCount} ${kpis.approvedCount === 1 ? 'pedido aprovado' : 'pedidos aprovados'} no período`
              : 'Nenhum pedido aprovado no período'
          }
          icon={Wallet}
          tone="crimson"
        />
        <KpiCard
          label="Total de Pedidos"
          value={kpis.totalCount.toLocaleString('pt-BR')}
          helper={`${kpis.approvedCount} aprovados · ${kpis.pendingCount} pendentes · ${kpis.refusedCount} recusados`}
          icon={Users}
          tone="gold"
        />
        <KpiCard
          label="Ticket Médio"
          value={formatBRL(kpis.averageTicket)}
          helper={
            kpis.approvedCount > 0
              ? 'Média por pedido com pagamento aprovado'
              : 'Sem pedidos aprovados no período'
          }
          icon={Receipt}
          tone="charcoal"
        />
        <KpiCard
          label="Taxa de Aprovação"
          value={approvalRateLabel}
          helper={`${kpis.approvedCount} de ${kpis.totalCount} ${kpis.totalCount === 1 ? 'pedido aprovado' : 'pedidos aprovados'}`}
          icon={TrendingUp}
          tone="emerald"
        />
      </section>

      {/* Search, filters & order list */}
      <section className="overflow-hidden rounded-[14px] border border-[#EAE6DF] bg-white shadow-[0_8px_30px_rgba(43,43,43,0.04)]">
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-editorial text-2xl text-[#2B2B2B]">Compras Detalhadas</h2>
            <p className="mt-1 text-sm text-[#6E6E6E]">
              Busque por cliente, CPF ou número do pedido e refine pelos filtros rápidos abaixo.
            </p>
          </div>

          <div className="max-w-2xl">
            <label htmlFor="dashboard-search" className={labelClass}>
              Buscar cliente, CPF ou nº do pedido
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A948A]" />
              <input
                id="dashboard-search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Ex: Ana Beatriz, 529.982.247-25 ou AJ-482913"
                className={`${fieldClass} pr-10 pl-10`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1.5 text-[#6E6E6E] transition-colors hover:bg-[#F4F1EC] hover:text-[#2B2B2B] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-[#9A948A] uppercase">
                Status do pagamento
              </p>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por status do pagamento">
                <FilterPill
                  active={statusFilter === 'all'}
                  onClick={() => setStatusFilter('all')}
                  count={statusCounts.all}
                >
                  Todos
                </FilterPill>
                {PAYMENT_STATUSES.map((status) => (
                  <FilterPill
                    key={status}
                    active={statusFilter === status}
                    onClick={() => setStatusFilter(status)}
                    count={statusCounts[status]}
                  >
                    {PAYMENT_STATUS_LABELS[status]}
                  </FilterPill>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-[#9A948A] uppercase">
                Método de pagamento
              </p>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por método de pagamento">
                <FilterPill
                  active={methodFilter === 'all'}
                  onClick={() => setMethodFilter('all')}
                  count={methodCounts.all}
                >
                  Todos
                </FilterPill>
                {PAYMENT_METHODS.map((method) => (
                  <FilterPill
                    key={method}
                    active={methodFilter === method}
                    onClick={() => setMethodFilter(method)}
                    count={methodCounts[method]}
                  >
                    <MethodIcon
                      method={method}
                      className={`h-3 w-3 ${
                        methodFilter === method ? 'text-white' : 'text-[#C5A059]'
                      }`}
                    />
                    {PAYMENT_METHOD_LABELS[method]}
                  </FilterPill>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1EDE6] pt-4 text-xs text-[#6E6E6E]">
            <span>
              Exibindo <strong className="text-[#2B2B2B]">{visibleOrders.length}</strong> de{' '}
              <strong className="text-[#2B2B2B]">{periodOrders.length}</strong>{' '}
              {periodOrders.length === 1 ? 'pedido' : 'pedidos'} no período
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-[#C81E1E] underline-offset-4 transition-colors hover:text-[#A81818] hover:underline cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <div className="border-t border-[#EAE6DF] px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAFAFA] text-[#C5A059]">
              <Search className="h-5 w-5" />
            </div>
            <p className="font-editorial mt-3 text-2xl text-[#2B2B2B]">Nenhum pedido encontrado</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#6E6E6E]">
              {hasActiveFilters
                ? 'Ajuste a busca ou limpe os filtros para visualizar outros pedidos do período.'
                : 'Ainda não há pedidos registrados neste período.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center justify-center rounded-[10px] border border-[#EAE6DF] bg-white px-4 py-2.5 text-xs font-semibold tracking-[0.08em] text-[#2B2B2B] uppercase transition hover:border-[#C5A059] cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto border-t border-[#EAE6DF] xl:block">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EAE6DF] bg-[#FAFAFA] text-[10px] tracking-[0.14em] text-[#6E6E6E] uppercase">
                    <th className="px-6 py-3.5 font-semibold">Pedido</th>
                    <th className="px-4 py-3.5 font-semibold">Cliente</th>
                    <th className="px-4 py-3.5 font-semibold">Itens</th>
                    <th className="px-4 py-3.5 font-semibold">Pagamento</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Total</th>
                    <th className="px-6 py-3.5 text-right font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE6]">
                  {visibleOrders.map((order) => (
                    <tr key={order.id} className="align-top transition-colors hover:bg-[#FCFBF9]">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#2B2B2B] tabular-nums">
                          {formatOrderNumber(order.id)}
                        </p>
                        <p className="mt-1 text-[11px] whitespace-nowrap text-[#6E6E6E]">
                          {formatOrderDateTime(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <CustomerInfo order={order} />
                      </td>
                      <td className="px-4 py-4">
                        <OrderItemsList order={order} limit={2} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2B2B2B]">
                          <MethodIcon method={order.paymentMethod} />
                          {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={order.paymentStatus} />
                          {isInstallmentPurchase(order) && (
                            <span className="rounded-full border border-[#EAE6DF] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E6E]">
                              Parcelado
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#6E6E6E]">
                          {formatInstallmentLabel(order)}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <p className="font-bold whitespace-nowrap text-[#2B2B2B] tabular-nums">
                          {formatBRL(order.total)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
                          {isInstallmentPurchase(order) ? `${order.installments}x` : 'À vista'}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#EAE6DF] bg-white px-3 py-2 text-[11px] font-semibold whitespace-nowrap text-[#2B2B2B] transition hover:border-[#C5A059] hover:text-[#8A6A2F] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ver Detalhes
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet cards */}
            <div className="divide-y divide-[#EAE6DF] border-t border-[#EAE6DF] xl:hidden">
              {visibleOrders.map((order) => (
                <article key={order.id} className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#2B2B2B] tabular-nums">
                        {formatOrderNumber(order.id)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
                        {formatOrderDateTime(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.paymentStatus} />
                  </div>

                  <CustomerInfo order={order} />

                  <div className="rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-3">
                    <OrderItemsList order={order} limit={3} />
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-3 rounded-[10px] border border-[#EAE6DF] bg-white p-3">
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2B2B2B]">
                        <MethodIcon method={order.paymentMethod} />
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        {isInstallmentPurchase(order) && (
                          <span className="rounded-full border border-[#EAE6DF] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E6E]">
                            Parcelado
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-[11px] text-[#6E6E6E]">
                        {formatInstallmentLabel(order)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-semibold tracking-[0.12em] text-[#9A948A] uppercase">
                        Total
                      </p>
                      <p className="text-base font-bold text-[#2B2B2B] tabular-nums">
                        {formatBRL(order.total)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#EAE6DF] bg-white px-3 py-2.5 text-xs font-semibold text-[#2B2B2B] transition hover:border-[#C5A059] hover:text-[#8A6A2F] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Ver Detalhes do Pedido
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {selectedOrder && <OrderDetailDrawer order={selectedOrder} onClose={closeDrawer} />}
    </div>
  );
};
