import React from 'react';
import { Link } from 'react-router-dom';
import { VISUAL_CATEGORIES } from '../data/catalog';

export const CategoryStrip: React.FC = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
      <div className="mb-10 flex flex-col items-center text-center">
        <span className="text-[11px] font-semibold tracking-[0.22em] text-[#C5A059] uppercase">
          Curadoria por Essência
        </span>
        <h2 className="font-editorial mt-2 text-3xl font-medium text-[#2B2B2B] sm:text-4xl">
          Navegue pelo seu Closet
        </h2>
        <div className="mt-3 h-[1px] w-16 bg-[#C5A059]/60" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
        {VISUAL_CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            to={`/colecao/${cat.slug}`}
            className="group flex flex-col items-center rounded-[12px] border border-[#EAE6DF] bg-[#FAFAFA] p-3.5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A059] hover:bg-white hover:shadow-[0_12px_32px_rgba(43,43,43,0.06)]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] bg-white">
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <h3 className="font-editorial mt-3.5 text-xl font-medium text-[#2B2B2B] transition-colors group-hover:text-[#C5A059]">
              {cat.title}
            </h3>
            <p className="mt-0.5 text-[11px] tracking-wide text-[#6E6E6E]">
              {cat.subtitle}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};
