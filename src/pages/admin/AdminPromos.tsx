import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { MAIN_CATEGORIES, formatBRL, formatCouponOff } from '../../data/catalog';
import { useCatalog } from '../../context/CatalogContext';
import type { Coupon, MainCategorySlug } from '../../types/store';
import { cardClass, fieldClass, ghostBtnClass, labelClass, primaryBtnClass } from './ui';

const emptyCoupon = (): Coupon => ({
  id: `cp-${Date.now().toString(36)}`,
  code: '',
  discountType: 'percent',
  value: 10,
  minOrderValue: 0,
  expiresAt: '',
  active: true,
});

export const AdminPromos: React.FC = () => {
  const { coupons, products, saveCoupon, deleteCoupon, applyCategoryDiscount } = useCatalog();
  const [draft, setDraft] = useState<Coupon>(emptyCoupon);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [category, setCategory] = useState<MainCategorySlug | 'todas'>('moda-intima');
  const [bulkType, setBulkType] = useState<'percent' | 'fixed'>('percent');
  const [bulkValue, setBulkValue] = useState('10');
  const [confirmBulk, setConfirmBulk] = useState(false);

  const editing = coupons.some((coupon) => coupon.id === draft.id && draft.code !== '');

  const submitCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');
    const code = draft.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9]{4,16}$/.test(code)) {
      setError('O código deve ter de 4 a 16 letras ou números, como ANNAJU10.');
      return;
    }
    if (draft.value <= 0 || (draft.discountType === 'percent' && draft.value > 90)) {
      setError('Use um desconto de até 90% ou um valor fixo maior que zero.');
      return;
    }
    if (draft.minOrderValue < 0) {
      setError('O pedido mínimo não pode ser negativo.');
      return;
    }
    if (!draft.expiresAt) {
      setError('Defina a validade do cupom.');
      return;
    }
    const saveError = saveCoupon({ ...draft, code, minOrderValue: draft.minOrderValue || 0 });
    if (saveError) {
      setError(saveError);
      return;
    }
    setDraft(emptyCoupon());
    setNotice(`Cupom ${code} disponível no checkout.`);
  };

  const affected = products.filter(
    (product) => category === 'todas' || product.categories.includes(category)
  ).length;

  const applyBulk = () => {
    const value = Number(String(bulkValue).replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0 || (bulkType === 'percent' && value > 90)) {
      setError('Informe um desconto válido de até 90%.');
      setConfirmBulk(false);
      return;
    }
    const result = applyCategoryDiscount(category, bulkType, value);
    setConfirmBulk(false);
    if (result.error) {
      setError(result.error);
      setNotice('');
      return;
    }
    setError('');
    setNotice(
      `Desconto aplicado em ${result.updated} peça${result.updated === 1 ? '' : 's'}. A vitrine já mostra os novos preços.`
    );
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">Campanhas</p>
        <h1 className="font-editorial mt-1 text-4xl font-medium text-[#2B2B2B]">Promoções e Cupons</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E6E6E]">
          Cupons passam a valer na sacola e no checkout assim que são salvos. Descontos por categoria atualizam o preço das peças.
        </p>
      </header>

      <form onSubmit={submitCoupon} className={cardClass}>
        <h2 className="font-editorial text-2xl text-[#2B2B2B]">
          {coupons.some((coupon) => coupon.id === draft.id) ? 'Editar cupom' : 'Novo cupom'}
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="coupon-code">Código</label>
            <input
              id="coupon-code"
              value={draft.code}
              onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })}
              className={fieldClass}
              placeholder="ANNAJU10"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="coupon-type">Tipo de desconto</label>
            <select
              id="coupon-type"
              value={draft.discountType}
              onChange={(event) =>
                setDraft({ ...draft, discountType: event.target.value as Coupon['discountType'] })
              }
              className={fieldClass}
            >
              <option value="percent">Porcentagem</option>
              <option value="fixed">Valor fixo</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="coupon-value">
              {draft.discountType === 'percent' ? 'Porcentagem' : 'Valor do desconto'}
            </label>
            <input
              id="coupon-value"
              inputMode="decimal"
              value={draft.value}
              onChange={(event) => setDraft({ ...draft, value: Number(event.target.value.replace(',', '.')) || 0 })}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="coupon-min">Valor mínimo de compra</label>
            <input
              id="coupon-min"
              inputMode="decimal"
              value={draft.minOrderValue}
              onChange={(event) =>
                setDraft({ ...draft, minOrderValue: Number(event.target.value.replace(',', '.')) || 0 })
              }
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="coupon-exp">Validade</label>
            <input
              id="coupon-exp"
              type="date"
              value={draft.expiresAt}
              onChange={(event) => setDraft({ ...draft, expiresAt: event.target.value })}
              className={fieldClass}
            />
          </div>
          <label className="flex items-end gap-2 pb-3 text-sm">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(event) => setDraft({ ...draft, active: event.target.checked })}
              className="accent-[#C81E1E]"
            />
            Cupom ativo
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className={primaryBtnClass}>
            {editing ? 'Salvar cupom' : 'Criar cupom'}
          </button>
          {coupons.some((coupon) => coupon.id === draft.id) && (
            <button type="button" className={ghostBtnClass} onClick={() => setDraft(emptyCoupon())}>
              Limpar
            </button>
          )}
        </div>
      </form>

      <section className={cardClass}>
        <h2 className="font-editorial text-2xl text-[#2B2B2B]">Cupons cadastrados</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE6DF] text-[11px] tracking-[0.12em] text-[#6E6E6E] uppercase">
                <th className="py-2 pr-3 font-semibold">Código</th>
                <th className="py-2 pr-3 font-semibold">Desconto</th>
                <th className="py-2 pr-3 font-semibold">Mínimo</th>
                <th className="py-2 pr-3 font-semibold">Validade</th>
                <th className="py-2 pr-3 font-semibold">Status</th>
                <th className="py-2 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b border-[#F4F1EC]">
                  <td className="py-3 pr-3 font-semibold tracking-wide">{coupon.code}</td>
                  <td className="py-3 pr-3">{formatCouponOff(coupon)}</td>
                  <td className="py-3 pr-3">{coupon.minOrderValue > 0 ? formatBRL(coupon.minOrderValue) : 'Sem mínimo'}</td>
                  <td className="py-3 pr-3">{coupon.expiresAt ? coupon.expiresAt.split('-').reverse().join('/') : '—'}</td>
                  <td className="py-3 pr-3">{coupon.active ? 'Ativo' : 'Inativo'}</td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className={ghostBtnClass}
                        onClick={() => {
                          setDraft(coupon);
                          setError('');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        aria-label={`Excluir cupom ${coupon.code}`}
                        className="rounded-[10px] border border-[#EAE6DF] p-2.5 text-[#C81E1E] cursor-pointer"
                        onClick={() => {
                          const deleteError = deleteCoupon(coupon.id);
                          setError(deleteError ?? '');
                          if (!deleteError) setNotice(`Cupom ${coupon.code} removido.`);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="font-editorial text-2xl text-[#2B2B2B]">Desconto em massa</h2>
        <p className="mt-2 text-sm text-[#6E6E6E]">
          Aplica o desconto sobre o preço cheio da categoria e marca as peças como promoção.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="bulk-category">Categoria</label>
            <select
              id="bulk-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as MainCategorySlug | 'todas')}
              className={fieldClass}
            >
              <option value="todas">Todo o catálogo</option>
              {MAIN_CATEGORIES.filter((item) => item.slug !== 'promocoes').map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="bulk-type">Tipo</label>
            <select
              id="bulk-type"
              value={bulkType}
              onChange={(event) => setBulkType(event.target.value as 'percent' | 'fixed')}
              className={fieldClass}
            >
              <option value="percent">Porcentagem</option>
              <option value="fixed">Valor fixo</option>
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="bulk-value">Valor</label>
            <input
              id="bulk-value"
              value={bulkValue}
              onChange={(event) => setBulkValue(event.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-[#6E6E6E]">{affected} peças nesta seleção.</p>
        <button type="button" className={`${primaryBtnClass} mt-4`} onClick={() => setConfirmBulk(true)}>
          Aplicar desconto
        </button>
      </section>

      {(error || notice) && (
        <p className={`text-sm ${error ? 'text-[#C81E1E]' : 'text-[#2B2B2B]'}`}>{error || notice}</p>
      )}

      {confirmBulk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B2B]/40 p-4">
          <div className="w-full max-w-md rounded-[14px] border border-[#EAE6DF] bg-white p-6">
            <h3 className="font-editorial text-2xl">Aplicar desconto</h3>
            <p className="mt-2 text-sm text-[#6E6E6E]">
              Os preços de {affected} peças serão recalculados e publicados na loja.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={ghostBtnClass} onClick={() => setConfirmBulk(false)}>
                Cancelar
              </button>
              <button type="button" className={primaryBtnClass} onClick={applyBulk}>
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
