import React, { useState } from 'react';
import { Ruler, Sparkles, X } from 'lucide-react';
import type { SizeOption } from '../types/store';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: 'intimates' | 'fitness';
  onSelectSize?: (size: SizeOption) => void;
}

const INTIMATES_ROWS = [
  { size: 'P', manequim: '36 - 38', busto: '80 - 86', torax: '68 - 73', quadril: '88 - 94' },
  { size: 'M', manequim: '40 - 42', busto: '87 - 93', torax: '74 - 79', quadril: '95 - 101' },
  { size: 'G', manequim: '44', busto: '94 - 100', torax: '80 - 85', quadril: '102 - 108' },
  { size: 'GG', manequim: '46 - 48', busto: '101 - 108', torax: '86 - 92', quadril: '109 - 116' },
];

const FITNESS_ROWS = [
  { size: 'P', manequim: '36 - 38', busto: '82 - 88', cintura: '62 - 68', quadril: '88 - 95' },
  { size: 'M', manequim: '40 - 42', busto: '89 - 95', cintura: '69 - 76', quadril: '96 - 103' },
  { size: 'G', manequim: '44', busto: '96 - 102', cintura: '77 - 84', quadril: '104 - 111' },
  { size: 'GG', manequim: '46 - 48', busto: '103 - 110', cintura: '85 - 93', quadril: '112 - 120' },
];

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  open,
  onClose,
  defaultTab = 'intimates',
  onSelectSize,
}) => {
  const [tab, setTab] = useState<'intimates' | 'fitness'>(defaultTab);
  const [bustCm, setBustCm] = useState<number>(89);
  const [hipCm, setHipCm] = useState<number>(98);

  if (!open) return null;

  const recommendedSize: SizeOption = (() => {
    const score = (bustCm + hipCm) / 2;
    if (score < 88) return 'P';
    if (score < 97) return 'M';
    if (score < 105) return 'G';
    return 'GG';
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B2B]/45 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[12px] border border-[#EAE6DF] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#EAE6DF] bg-[#FAFAFA] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="h-5 w-5 text-[#C5A059]" />
            <h3 className="font-editorial text-2xl font-medium text-[#2B2B2B]">
              Guia de Medidas Interativo
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia de medidas"
            className="rounded-full p-1.5 text-[#6E6E6E] hover:bg-white hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto p-6">
          <div className="mb-5 flex gap-2 rounded-[10px] border border-[#EAE6DF] bg-[#FAFAFA] p-1">
            <button
              type="button"
              onClick={() => setTab('intimates')}
              className={`flex-1 rounded-[8px] py-2 text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                tab === 'intimates'
                  ? 'bg-white text-[#2B2B2B] shadow-sm'
                  : 'text-[#6E6E6E] hover:text-[#2B2B2B]'
              }`}
            >
              Moda Íntima &amp; Bodys
            </button>
            <button
              type="button"
              onClick={() => setTab('fitness')}
              className={`flex-1 rounded-[8px] py-2 text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                tab === 'fitness'
                  ? 'bg-white text-[#2B2B2B] shadow-sm'
                  : 'text-[#6E6E6E] hover:text-[#2B2B2B]'
              }`}
            >
              Moda Esportiva
            </button>
          </div>

          <div className="mb-6 rounded-[10px] border border-[#C5A059]/45 bg-[#FAFAFA] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#2B2B2B] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
                Descubra seu tamanho ideal
              </span>
              <span className="rounded-full bg-[#C5A059]/18 px-3 py-0.5 text-xs font-semibold text-[#2B2B2B]">
                Sugestão: Tamanho {recommendedSize}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#6E6E6E]">
                  <span>Busto</span>
                  <span className="font-semibold text-[#2B2B2B]">{bustCm} cm</span>
                </div>
                <input
                  type="range"
                  min={76}
                  max={114}
                  value={bustCm}
                  onChange={(e) => setBustCm(Number(e.target.value))}
                  className="w-full accent-[#C5A059]"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#6E6E6E]">
                  <span>Quadril</span>
                  <span className="font-semibold text-[#2B2B2B]">{hipCm} cm</span>
                </div>
                <input
                  type="range"
                  min={84}
                  max={124}
                  value={hipCm}
                  onChange={(e) => setHipCm(Number(e.target.value))}
                  className="w-full accent-[#C5A059]"
                />
              </div>
            </div>

            {onSelectSize && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onSelectSize(recommendedSize);
                    onClose();
                  }}
                  className="rounded-[8px] bg-[#2B2B2B] px-4 py-1.5 text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#D91A1A] cursor-pointer"
                >
                  Aplicar tamanho {recommendedSize}
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-[10px] border border-[#EAE6DF]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAFA] text-[11px] tracking-wider text-[#6E6E6E] uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tam.</th>
                  <th className="px-4 py-3 font-semibold">Manequim</th>
                  <th className="px-4 py-3 font-semibold">Busto (cm)</th>
                  <th className="px-4 py-3 font-semibold">
                    {tab === 'intimates' ? 'Tórax (cm)' : 'Cintura (cm)'}
                  </th>
                  <th className="px-4 py-3 font-semibold">Quadril (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EC]">
                {(tab === 'intimates' ? INTIMATES_ROWS : FITNESS_ROWS).map((row) => (
                  <tr
                    key={row.size}
                    className={
                      row.size === recommendedSize
                        ? 'bg-[#C5A059]/10 font-medium text-[#2B2B2B]'
                        : 'text-[#6E6E6E]'
                    }
                  >
                    <td className="px-4 py-3 font-semibold text-[#2B2B2B]">{row.size}</td>
                    <td className="px-4 py-3">{row.manequim}</td>
                    <td className="px-4 py-3">{row.busto}</td>
                    <td className="px-4 py-3">
                      {'torax' in row ? row.torax : row.cintura}
                    </td>
                    <td className="px-4 py-3">{row.quadril}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-[#6E6E6E]">
            Dica do Atelier: se ficar entre dois tamanhos em peças de{' '}
            <strong className="text-[#2B2B2B]">Alta Sustentação</strong>, escolha o
            maior para um ajuste confortável ou o menor caso prefira compressão firme.
          </p>
        </div>
      </div>
    </div>
  );
};
