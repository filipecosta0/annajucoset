import React, { useState } from 'react';
import { Check, Gift, Sparkles, X } from 'lucide-react';
import { WELCOME_COUPON_CODE } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const WelcomeModal: React.FC = () => {
  const {
    isWelcomeOpen,
    setIsWelcomeOpen,
    welcomeClaimedEmail,
    claimWelcomeDiscount,
  } = useStore();
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isWelcomeOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    claimWelcomeDiscount(email.trim());
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(WELCOME_COUPON_CODE);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B2B]/40 p-4 backdrop-blur-sm animate-fade-in"
      onClick={() => setIsWelcomeOpen(false)}
    >
      <div
        className="relative grid w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-white shadow-2xl sm:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsWelcomeOpen(false)}
          aria-label="Fechar convite de boas-vindas"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 text-[#6E6E6E] shadow-sm hover:text-[#2B2B2B] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Editorial Image */}
        <div className="relative hidden sm:col-span-5 sm:block">
          <img
            src="/images/prod-lingerie-ivory-hover.jpg"
            alt="Renda Chantilly e detalhe dourado Annaju Closet"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B2B2B]/45 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <BrandLogo variant="white" compact />
          </div>
        </div>

        {/* Right Copy & Form */}
        <div className="p-7 sm:col-span-7 sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#FAFAFA] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#C5A059] uppercase">
            <Gift className="h-3 w-3" />
            Boas-vindas Exclusivas
          </div>

          {!welcomeClaimedEmail ? (
            <>
              <h3 className="font-editorial mt-4 text-3xl font-medium leading-tight text-[#2B2B2B]">
                Ganhe <span className="text-[#D91A1A]">10% OFF</span> na sua primeira compra
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#6E6E6E] sm:text-sm">
                Receba em primeira mão nossos lançamentos de Moda Íntima e Esportiva,
                além de um presente especial para o seu primeiro pedido.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu melhor e-mail"
                  className="w-full rounded-[9px] border border-[#EAE6DF] bg-[#FAFAFA] px-4 py-3 text-sm text-[#2B2B2B] placeholder:text-[#6E6E6E]/70 focus:border-[#C5A059] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-[9px] bg-[#D91A1A] py-3 text-xs font-semibold tracking-[0.12em] text-white uppercase shadow-[0_6px_18px_rgba(217,26,26,0.2)] transition-colors hover:bg-[#B81414] cursor-pointer"
                >
                  Desbloquear 10% OFF
                </button>
              </form>

              <button
                type="button"
                onClick={() => setIsWelcomeOpen(false)}
                className="mt-3 block w-full text-center text-[11px] text-[#6E6E6E] hover:underline cursor-pointer"
              >
                Prefiro continuar navegando sem o desconto
              </button>
            </>
          ) : (
            <div className="py-4">
              <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5A059]">
                <Sparkles className="h-4 w-4" />
                Seu presente já está ativo!
              </div>
              <h3 className="font-editorial text-3xl font-medium text-[#2B2B2B]">
                Cupom liberado e aplicado
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6E6E6E]">
                O cupom abaixo já foi aplicado automaticamente à sua sacola para{' '}
                <strong className="text-[#2B2B2B]">{welcomeClaimedEmail}</strong>.
              </p>

              <div className="mt-4 flex items-center justify-between rounded-[9px] border border-dashed border-[#C5A059] bg-[#FAFAFA] px-4 py-3">
                <span className="font-mono text-base font-bold tracking-widest text-[#2B2B2B]">
                  {WELCOME_COUPON_CODE}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D91A1A] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copiado
                    </>
                  ) : (
                    'Copiar'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
