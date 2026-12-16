import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { MAIN_CATEGORIES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { claimWelcomeDiscount, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    claimWelcomeDiscount(email.trim());
    setSubscribed(true);
    setEmail('');
    showToast('Bem-vinda ao Closet! Cupom ANNAJU10 liberado.');
  };

  return (
    <footer className="border-t border-[#C5A059]/35 bg-[#FAFAFA] text-[#2B2B2B]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandLogo variant="badge" compact />
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#6E6E6E] sm:text-sm">
              Moda íntima feminina e activewear de alto padrão. Criamos peças que
              celebram a leveza, o conforto anatômico e a sofisticação em cada momento
              da mulher contemporânea.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://wa.me/5575983403662?text=Ol%C3%A1%2C%20Annaju%20Closet!%20Gostaria%20de%20ajuda%20para%20escolher%20minhas%20pe%C3%A7as."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Annaju Closet"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE6DF] bg-white text-[#6E6E6E] transition-colors hover:border-[#C5A059] hover:text-[#C5A059]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href="https://www.instagram.com/annajuclosett"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Annaju Closet"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE6DF] bg-white text-[#6E6E6E] transition-colors hover:border-[#C5A059] hover:text-[#C5A059]"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="mailto:annajusocial1946@gmail.com"
                aria-label="E-mail Annaju Closet"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE6DF] bg-white text-[#6E6E6E] transition-colors hover:border-[#C5A059] hover:text-[#C5A059]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#6E6E6E]">
              <li>
                <a
                  href="https://wa.me/5575983403662"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#2B2B2B]"
                >
                  (75) 98340-3662
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/annajuclosett"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#2B2B2B]"
                >
                  @annajuclosett
                </a>
              </li>
              <li>
                <a
                  href="mailto:annajusocial1946@gmail.com"
                  className="break-all transition-colors hover:text-[#2B2B2B]"
                >
                  annajusocial1946@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#C5A059] uppercase">
              Coleções
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#6E6E6E]">
              {MAIN_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/colecao/${c.slug}`}
                    className="transition-colors hover:text-[#2B2B2B]"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Institutional & Policies */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#C5A059] uppercase">
              Atendimento
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#6E6E6E]">
              <li>
                <Link to="/politicas/trocas" className="hover:text-[#2B2B2B]">
                  Política de Troca Grátis
                </Link>
              </li>
              <li>
                <Link to="/politicas/envio" className="hover:text-[#2B2B2B]">
                  Prazos &amp; Envios
                </Link>
              </li>
              <li>
                <Link to="/politicas/privacidade" className="hover:text-[#2B2B2B]">
                  Privacidade &amp; LGPD
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#2B2B2B]">
                  Finalizar Sacola
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#C5A059] uppercase">
              Newsletter Privée
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#6E6E6E]">
              Assine e receba convites antecipados para lançamentos e{' '}
              <strong className="text-[#2B2B2B]">10% OFF</strong> na primeira compra.
            </p>
            <form onSubmit={handleSubscribe} className="mt-3.5 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
                className="w-full rounded-[9px] border border-[#EAE6DF] bg-white px-3.5 py-2.5 text-xs text-[#2B2B2B] focus:border-[#C5A059] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-[9px] bg-[#2B2B2B] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#D91A1A] cursor-pointer"
              >
                {subscribed ? <Check className="h-4 w-4" /> : 'Assinar'}
              </button>
            </form>

            {/* Payment badges */}
            <div className="mt-6">
              <p className="mb-2 text-[10px] font-semibold tracking-wider text-[#6E6E6E] uppercase">
                Formas de Pagamento
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[#2B2B2B]">
                {['PIX (5% OFF)', 'VISA', 'MASTERCARD', 'ELO', 'AMEX', '6x SEM JUROS'].map(
                  (badge) => (
                    <span
                      key={badge}
                      className="rounded-[6px] border border-[#EAE6DF] bg-white px-2.5 py-1 text-[#6E6E6E]"
                    >
                      {badge}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#EAE6DF] pt-6 text-[11px] text-[#6E6E6E] sm:flex-row">
          <p>
            © 2026 Annaju Closet Ltda. Todos os direitos
            reservados.
          </p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C5A059]" />
            Compra 100% Segura • Checkout Transparente Certificado
          </p>
        </div>
      </div>
    </footer>
  );
};
