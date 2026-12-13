import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, ShieldCheck, Truck } from 'lucide-react';

const BENEFITS = [
  {
    icon: RefreshCw,
    title: 'Troca Grátis',
    description: 'Primeira troca sem custo em até 30 dias após o recebimento.',
  },
  {
    icon: ShieldCheck,
    title: 'Compra Segura',
    description: 'Ambiente criptografado e checkout transparente com Pix e 6x.',
  },
  {
    icon: Truck,
    title: 'Envio Rápido',
    description: 'Despacho em até 24h úteis com embalagem perfumada e discreta.',
  },
];

export const ConceptDivider: React.FC = () => {
  return (
    <section className="border-y border-[#EAE6DF] bg-[#FAFAFA]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Textile Image */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[12px] border border-[#C5A059]/30 bg-white p-2 shadow-[0_8px_30px_rgba(43,43,43,0.05)]">
              <img
                src="/images/concept-atelier.jpg"
                alt="Renda Chantilly e malha técnica seamless Annaju Closet"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[9px] object-cover"
              />
              <div className="absolute bottom-5 left-5 rounded-[8px] border border-[#C5A059]/40 bg-white/92 px-4 py-2 backdrop-blur-sm">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#C5A059] uppercase">
                  Atelier &amp; Tecnologia Têxtil
                </p>
              </div>
            </div>
          </div>

          {/* Manifesto Copy + Minimalist Gold Icons */}
          <div className="lg:col-span-6">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
              Essência Annaju Closet
            </span>
            <h2 className="font-editorial mt-2 text-3xl font-medium leading-tight text-[#2B2B2B] sm:text-4xl">
              Da delicadeza da renda à precisão do movimento.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#6E6E6E] sm:text-base">
              Cada peça nasce da união entre matérias-primas nobres e modelagem
              anatômica feminina. Das rendas francesas de toque macio às poliamidas
              inteligentes com proteção UV50+ e zero transparência, vestimos o seu
              bem-estar em todos os momentos do dia.
            </p>

            <div className="mt-8 grid gap-5 border-t border-[#EAE6DF] pt-7 sm:grid-cols-3">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex flex-col">
                    <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/45 bg-white text-[#C5A059]">
                      <Icon className="h-4 w-4 stroke-[1.6]" />
                    </div>
                    <h3 className="text-xs font-semibold tracking-wider text-[#2B2B2B] uppercase">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E6E6E]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <Link
                to="/colecao/conjuntos"
                className="inline-flex items-center gap-2 border-b border-[#C5A059] pb-1 text-xs font-semibold tracking-[0.14em] text-[#2B2B2B] uppercase transition-colors hover:text-[#D91A1A]"
              >
                Conhecer nossos conjuntos coordenados →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
