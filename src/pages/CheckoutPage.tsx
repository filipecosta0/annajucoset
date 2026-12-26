import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  formatBRL,
  formatInstallment,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingCost,
    totalWithShipping,
    pixTotal,
    cep,
    shippingQuote,
    shippingMethod,
    setShippingMethod,
    calculateCep,
    clearCart,
    addOrder,
    appliedCoupon,
    showToast,
    couponLabel,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit'>('pix');
  const [installments, setInstallments] = useState(6);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');

  const [cepInput, setCepInput] = useState(cep);
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [cityState, setCityState] = useState('');

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedPayment, setConfirmedPayment] = useState<'pix' | 'credit'>('pix');

  const pixCopiaECola =
    '00020126580014BR.GOV.BCB.PIX0136annajucloset-atelier-pagamentos@pix.br5204000053039865802BR5913ANNAJU CLOSET6009SAO PAULO62070503***6304A1B2';

  const handleCepChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 8);
    const formatted =
      digits.length <= 5 ? digits : `${digits.slice(0, 5)}-${digits.slice(5)}`;
    setCepInput(formatted);
    if (digits.length === 8) {
      calculateCep(formatted);
      if (!street) setStreet('Alameda Lorena');
      if (!cityState) setCityState('São Paulo / SP');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const finalTotal = paymentMethod === 'pix' ? pixTotal : totalWithShipping;
    const orderId = `AJ-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const orderInstallments = paymentMethod === 'credit' ? installments : 1;
    const [rawCity, rawState] = cityState.split('/');
    const safeCep = cepInput || '01424-001';

    addOrder({
      id: orderId,
      date: now.toLocaleDateString('pt-BR'),
      createdAt: now.toISOString(),
      items: [...cart],
      subtotal,
      discountAmount,
      couponCode: appliedCoupon && discountAmount > 0 ? appliedCoupon : null,
      shippingCost,
      shippingMethod,
      total: finalTotal,
      paymentMethod,
      paymentStatus: paymentMethod === 'pix' ? 'pending' : 'approved',
      installments: orderInstallments,
      installmentValue: Math.round((finalTotal / orderInstallments) * 100) / 100,
      status:
        paymentMethod === 'pix'
          ? 'Aguardando pagamento Pix'
          : 'Pagamento aprovado',
      cep: safeCep,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        cpf: cpf.trim(),
      },
      address: {
        cep: safeCep,
        street: street.trim() || 'Alameda Lorena',
        number: number.trim() || 'S/N',
        complement: complement.trim() || undefined,
        city: (rawCity ?? '').trim() || 'São Paulo',
        state: (rawState ?? '').trim().toUpperCase() || 'SP',
      },
    });

    setConfirmedOrderId(orderId);
    setConfirmedTotal(finalTotal);
    setConfirmedPayment(paymentMethod);
    clearCart();
  };

  if (confirmedOrderId) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 animate-fade-up">
        <div className="rounded-[12px] border border-[#C5A059]/45 bg-[#FAFAFA] p-8 sm:p-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#C5A059]/15 text-[#C5A059]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
            Pedido Confirmado
          </span>
          <h1 className="font-editorial mt-2 text-3xl font-medium text-[#2B2B2B] sm:text-4xl">
            Obrigada pela sua compra, {fullName.split(' ')[0] || 'Cliente'}!
          </h1>
          <p className="mt-2 text-sm text-[#6E6E6E]">
            Pedido <strong className="text-[#2B2B2B]">#{confirmedOrderId}</strong>{' '}
            registrado com sucesso no valor total de{' '}
            <strong className="text-[#2B2B2B]">{formatBRL(confirmedTotal)}</strong>.
          </p>

          {confirmedPayment === 'pix' && (
            <div className="mt-6 rounded-[10px] border border-[#EAE6DF] bg-white p-5 text-left">
              <div className="flex items-center gap-3">
                <QrCode className="h-12 w-12 shrink-0 text-[#2B2B2B]" />
                <div>
                  <p className="text-xs font-semibold text-[#2B2B2B]">
                    Escaneie ou copie seu código Pix (5% OFF aplicado)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E6E6E]">
                    Assim que compensado, seu pedido segue para expedição em até 24h úteis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(pixCopiaECola);
                  showToast('Código Pix Copia e Cola copiado!');
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#C5A059] bg-[#FAFAFA] py-2.5 text-xs font-semibold text-[#2B2B2B] hover:bg-[#C5A059] hover:text-white transition-colors cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar Código Pix
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-[10px] bg-[#D91A1A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B81414]"
            >
              Voltar à Loja
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center animate-fade-in">
        <h1 className="font-editorial text-3xl text-[#2B2B2B]">
          Sua sacola está vazia
        </h1>
        <p className="mt-2 text-sm text-[#6E6E6E]">
          Adicione peças ao carrinho para iniciar o checkout transparente.
        </p>
        <Link
          to="/colecao"
          className="mt-6 inline-block rounded-[10px] bg-[#D91A1A] px-7 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#B81414]"
        >
          Explorar Catálogo
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12 animate-fade-in">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE6DF] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
            <Lock className="h-3.5 w-3.5" />
            Checkout Transparente
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-medium text-[#2B2B2B] sm:text-4xl">
            Finalizar Pedido
          </h1>
        </div>
        <Link to="/colecao" className="text-xs font-medium text-[#6E6E6E] hover:text-[#2B2B2B]">
          ← Continuar comprando
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-12">
        {/* Left: Customer, Address & Transparent Payment */}
        <div className="space-y-8 lg:col-span-7">
          {/* 1. Dados Pessoais */}
          <section className="rounded-[12px] border border-[#EAE6DF] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              1. Dados Pessoais
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Juliana Andrade"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  CPF
                </label>
                <input
                  type="text"
                  required
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  WhatsApp / Telefone
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(75) 98340-3662"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Endereço e Entrega */}
          <section className="rounded-[12px] border border-[#EAE6DF] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              2. Entrega
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  CEP
                </label>
                <input
                  type="text"
                  required
                  value={cepInput}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="00000-000"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  Endereço
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Rua, Avenida ou Alameda"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  Número
                </label>
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="123"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  Complemento
                </label>
                <input
                  type="text"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  placeholder="Apto, Bloco"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                  Cidade / UF
                </label>
                <input
                  type="text"
                  required
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="São Paulo / SP"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {shippingQuote && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] p-3 text-xs">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                      className="accent-[#C5A059]"
                    />
                    <span>
                      <strong className="block text-[#2B2B2B]">Envio Padrão</strong>
                      <span className="text-[11px] text-[#6E6E6E]">
                        {shippingQuote.standardDays}
                      </span>
                    </span>
                  </span>
                  <strong className="text-[#2B2B2B]">
                    {shippingCost === 0 && shippingMethod === 'standard'
                      ? 'Grátis'
                      : formatBRL(shippingQuote.standardPrice)}
                  </strong>
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] p-3 text-xs">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                      className="accent-[#C5A059]"
                    />
                    <span>
                      <strong className="block text-[#2B2B2B]">Expressa</strong>
                      <span className="text-[11px] text-[#6E6E6E]">
                        {shippingQuote.expressDays}
                      </span>
                    </span>
                  </span>
                  <strong className="text-[#2B2B2B]">
                    {formatBRL(shippingQuote.expressPrice)}
                  </strong>
                </label>
              </div>
            )}
          </section>

          {/* 3. Pagamento Transparente */}
          <section className="rounded-[12px] border border-[#EAE6DF] bg-white p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              3. Pagamento Transparente
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`flex flex-col items-start rounded-[10px] border p-4 text-left transition-all cursor-pointer ${
                  paymentMethod === 'pix'
                    ? 'border-[#C5A059] bg-[#FAFAFA] shadow-sm'
                    : 'border-[#EAE6DF] bg-white hover:border-[#C5A059]/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <QrCode className="h-5 w-5 text-[#C5A059]" />
                  <span className="rounded-full bg-[#D91A1A] px-2 py-0.5 text-[10px] font-semibold text-white">
                    5% OFF
                  </span>
                </div>
                <span className="mt-2.5 text-sm font-semibold text-[#2B2B2B]">
                  Pix Instantâneo
                </span>
                <span className="text-xs text-[#C5A059] font-semibold">
                  {formatBRL(pixTotal)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('credit')}
                className={`flex flex-col items-start rounded-[10px] border p-4 text-left transition-all cursor-pointer ${
                  paymentMethod === 'credit'
                    ? 'border-[#C5A059] bg-[#FAFAFA] shadow-sm'
                    : 'border-[#EAE6DF] bg-white hover:border-[#C5A059]/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <CreditCard className="h-5 w-5 text-[#C5A059]" />
                  <span className="text-[10px] font-semibold text-[#6E6E6E]">
                    Até 6x s/ juros
                  </span>
                </div>
                <span className="mt-2.5 text-sm font-semibold text-[#2B2B2B]">
                  Cartão de Crédito
                </span>
                <span className="text-xs text-[#6E6E6E]">
                  {formatInstallment(totalWithShipping, 6)}
                </span>
              </button>
            </div>

            {paymentMethod === 'pix' ? (
              <div className="mt-5 rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-4 text-xs text-[#6E6E6E]">
                <p className="flex items-center gap-1.5 font-semibold text-[#2B2B2B]">
                  <Sparkles className="h-4 w-4 text-[#C5A059]" />
                  Aprovação imediata com 5% de desconto aplicado
                </p>
                <p className="mt-1.5 leading-relaxed">
                  Ao finalizar o pedido, o QR Code e o código Pix Copia e Cola serão
                  exibidos na tela com validade de 30 minutos.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                    Número do Cartão
                  </label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="0000 0000 0000 0000"
                    className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                    Nome Impresso no Cartão
                  </label>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="COMO ESTÁ NO CARTÃO"
                    className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                    Validade (MM/AA)
                  </label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                    CVV
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="123"
                    className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#2B2B2B] focus:border-[#C5A059] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#6E6E6E]">
                    Parcelamento (sem juros)
                  </label>
                  <select
                    value={installments}
                    onChange={(e) => setInstallments(Number(e.target.value))}
                    className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-3.5 py-2.5 text-sm font-medium text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}x de {formatBRL(totalWithShipping / n)} sem juros (Total{' '}
                        {formatBRL(totalWithShipping)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-6">
            <h2 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              Resumo da Sacola
            </h2>

            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-[9px] border border-[#EAE6DF] bg-white p-2.5"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="h-16 w-14 rounded-[6px] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-editorial text-base font-medium text-[#2B2B2B]">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] text-[#6E6E6E]">
                      Tam {item.size} • {item.color.name} • Qtd {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#2B2B2B]">
                    {formatBRL(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#EAE6DF] pt-4 text-xs">
              <div className="flex justify-between text-[#6E6E6E]">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-medium text-[#C5A059]">
                  <span>Cupom {couponLabel ?? 'aplicado'}</span>
                  <span>-{formatBRL(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6E6E]">
                <span>Frete</span>
                <span>
                  {shippingCost === 0 ? (
                    <strong className="text-[#C5A059]">Grátis</strong>
                  ) : (
                    formatBRL(shippingCost)
                  )}
                </span>
              </div>
              {paymentMethod === 'pix' && (
                <div className="flex justify-between font-medium text-[#C5A059]">
                  <span>Desconto Pix (5% OFF)</span>
                  <span>-{formatBRL(totalWithShipping - pixTotal)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-[#EAE6DF] pt-3 text-base font-semibold text-[#2B2B2B]">
                <span>Total a pagar</span>
                <span>
                  {formatBRL(
                    paymentMethod === 'pix' ? pixTotal : totalWithShipping
                  )}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#D91A1A] py-4 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-[0_8px_22px_rgba(217,26,26,0.22)] transition-all hover:bg-[#B81414] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              {paymentMethod === 'pix'
                ? `Gerar Pix (${formatBRL(pixTotal)})`
                : `Confirmar em ${installments}x sem juros`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6E6E6E]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" />
              Seus dados são protegidos com criptografia TLS de ponta a ponta.
            </p>
          </div>
        </aside>
      </form>
    </main>
  );
};
