import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  const whatsappUrl =
    'https://wa.me/5575983403662?text=Ol%C3%A1%2C%20Annaju%20Closet!%20Gostaria%20de%20ajuda%20para%20escolher%20minhas%20pe%C3%A7as.';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div className="w-72 rounded-[12px] border border-[#EAE6DF] bg-white p-4 shadow-[0_14px_40px_rgba(43,43,43,0.12)] animate-fade-up">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
              Personal Shopper
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar atendimento"
              className="text-[#6E6E6E] hover:text-[#2B2B2B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="font-editorial text-lg font-medium text-[#2B2B2B]">
            Dúvidas de tamanho ou caimento?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#6E6E6E]">
            Nossas consultoras atendem pelo WhatsApp{' '}
            <a
              href="https://wa.me/5575983403662"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#2B2B2B] underline-offset-2 hover:text-[#C5A059] hover:underline"
            >
              (75) 98340-3662
            </a>{' '}
            de seg. a sáb., das 9h às 19h.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-[9px] bg-[#25D366] py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            Conversar no WhatsApp
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Atendimento via WhatsApp"
        className="group flex items-center gap-2 rounded-full border border-[#C5A059]/45 bg-white px-4 py-3 text-[#2B2B2B] shadow-[0_8px_24px_rgba(43,43,43,0.1)] transition-all duration-300 hover:border-[#C5A059] hover:shadow-[0_12px_30px_rgba(43,43,43,0.15)] cursor-pointer"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366]/15 text-[#1DA851]">
          <MessageCircle className="h-4 w-4" />
        </span>
        <span className="hidden text-xs font-medium tracking-wide text-[#2B2B2B] sm:inline">
          Consultoria WhatsApp
        </span>
      </button>
    </div>
  );
};
