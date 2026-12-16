import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { MAIN_CATEGORIES, formatBRL } from '../../data/catalog';
import { useCatalog } from '../../context/CatalogContext';
import type {
  MainCategorySlug,
  Product,
  ProductColor,
  SizeOption,
  VisualCategorySlug,
} from '../../types/store';
import { ImagePicker } from './ImagePicker';
import { cardClass, fieldClass, ghostBtnClass, labelClass, primaryBtnClass } from './ui';

const EDITABLE_CATEGORIES = MAIN_CATEGORIES.filter((category) => category.slug !== 'promocoes');
const SIZE_OPTIONS: SizeOption[] = ['P', 'M', 'G', 'GG'];
const COLOR_PRESETS: ProductColor[] = [
  { name: 'Marfim Pérola', hex: '#F3EDE2' },
  { name: 'Champagne', hex: '#D8C3A5' },
  { name: 'Vermelho Rubi', hex: '#B91C24' },
  { name: 'Preto', hex: '#1A1A1A' },
  { name: 'Branco', hex: '#FFFFFF' },
  { name: 'Nude', hex: '#E6C7B8' },
  { name: 'Rosa Blush', hex: '#E8B4B8' },
  { name: 'Grafite', hex: '#383B3E' },
  { name: 'Vinho', hex: '#6B1D2A' },
  { name: 'Dourado', hex: '#C5A059' },
];

interface Draft {
  id?: string;
  name: string;
  categories: MainCategorySlug[];
  priceOriginal: string;
  pricePromo: string;
  installments: string;
  sizes: SizeOption[];
  colors: ProductColor[];
  description: string;
  images: string[];
  isNew: boolean;
}

const emptyDraft = (): Draft => ({
  name: '',
  categories: ['moda-intima'],
  priceOriginal: '',
  pricePromo: '',
  installments: '6',
  sizes: ['P', 'M', 'G'],
  colors: [],
  description: '',
  images: [],
  isNew: false,
});

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function parseMoney(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s/g, '').replace(/^R\$/i, '');
  if (!cleaned) return null;
  const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

function visualCategoryFor(categories: MainCategorySlug[]): VisualCategorySlug {
  if (categories.includes('moda-esportiva')) return 'tops-leggings';
  if (categories.includes('conjuntos')) return 'lingeries';
  return 'lingeries';
}

function categoryLabel(slug: MainCategorySlug): string {
  return MAIN_CATEGORIES.find((category) => category.slug === slug)?.label ?? slug;
}

function draftFromProduct(product: Product): Draft {
  const onSale = Boolean(product.originalPrice && product.originalPrice > product.price);
  return {
    id: product.id,
    name: product.name,
    categories: product.categories.filter((category) => category !== 'promocoes'),
    priceOriginal: String(onSale ? product.originalPrice : product.price).replace('.', ','),
    pricePromo: onSale ? String(product.price).replace('.', ',') : '',
    installments: String(product.maxInstallments ?? 6),
    sizes: product.sizes.filter((size) => SIZE_OPTIONS.includes(size)),
    colors: product.colors,
    description: product.description,
    images: product.images,
    isNew: Boolean(product.isNew),
  };
}

export const AdminProducts: React.FC = () => {
  const { products, saveProduct, deleteProduct, setProductFlag } = useCatalog();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#C5A059');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const editing = products.find((product) => product.id === draft.id);

  const sorted = useMemo(
    () => [...products].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [products]
  );

  const toggleCategory = (slug: MainCategorySlug) => {
    setDraft((current) => {
      const exists = current.categories.includes(slug);
      const categories = exists
        ? current.categories.filter((item) => item !== slug)
        : [...current.categories, slug];
      return { ...current, categories };
    });
  };

  const toggleSize = (size: SizeOption) => {
    setDraft((current) => {
      const exists = current.sizes.includes(size);
      return {
        ...current,
        sizes: exists ? current.sizes.filter((item) => item !== size) : [...current.sizes, size],
      };
    });
  };

  const addColor = (color: ProductColor) => {
    const name = color.name.trim();
    if (!name) return;
    setDraft((current) => {
      if (current.colors.some((item) => item.name.toLowerCase() === name.toLowerCase())) return current;
      return { ...current, colors: [...current.colors, { name, hex: color.hex }] };
    });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');

    const name = draft.name.trim();
    const description = draft.description.trim();
    const original = parseMoney(draft.priceOriginal);
    const promoRaw = draft.pricePromo.trim();
    const promo = promoRaw ? parseMoney(promoRaw) : null;
    const installments = Number(draft.installments);

    if (name.length < 3) {
      setError('Informe o nome da peça.');
      return;
    }
    if (draft.categories.length === 0) {
      setError('Escolha ao menos uma categoria.');
      return;
    }
    if (original === null || original <= 0) {
      setError('Informe um preço original válido.');
      return;
    }
    if (promoRaw && (promo === null || promo <= 0)) {
      setError('O preço promocional precisa ser um valor válido.');
      return;
    }
    if (promo !== null && promo >= original) {
      setError('O preço promocional precisa ser menor que o preço original.');
      return;
    }
    if (!Number.isInteger(installments) || installments < 1 || installments > 12) {
      setError('O parcelamento deve ficar entre 1x e 12x.');
      return;
    }
    if (draft.sizes.length === 0) {
      setError('Selecione ao menos um tamanho.');
      return;
    }
    if (draft.colors.length === 0) {
      setError('Adicione ao menos uma cor.');
      return;
    }
    if (description.length < 12) {
      setError('Escreva uma descrição mais detalhada.');
      return;
    }
    if (draft.images.length === 0) {
      setError('Envie ao menos uma foto da peça.');
      return;
    }

    const categories = [...draft.categories];
    if (promo !== null && !categories.includes('promocoes')) categories.push('promocoes');

    const baseSlug = slugify(name) || 'peca';
    let slug = editing?.slug ?? baseSlug;
    if (!editing) {
      let suffix = 2;
      while (products.some((product) => product.slug === slug)) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
    }

    const id = editing?.id ?? `aj-${Date.now().toString(36)}`;
    const product: Product = {
      id,
      slug,
      sku: editing?.sku ?? `AJ-${id.slice(-6).toUpperCase()}`,
      name,
      shortTagline:
        editing && editing.description === description
          ? editing.shortTagline
          : description.replace(/\s+/g, ' ').slice(0, 110),
      categories,
      visualCategory: editing?.visualCategory ?? visualCategoryFor(categories),
      price: promo ?? original,
      originalPrice: promo !== null ? original : undefined,
      maxInstallments: installments,
      isNew: draft.isNew,
      images: draft.images,
      colors: draft.colors,
      sizes: SIZE_OPTIONS.filter((size) => draft.sizes.includes(size)),
      fabric: editing?.fabric ?? 'Modal Soft',
      supportLevel: editing?.supportLevel ?? 'Leve',
      description,
      composition: editing?.composition ?? [],
      highlights: editing?.highlights ?? [],
      care: editing?.care ?? ['Lavar à mão com sabão neutro em água fria'],
      buyTogetherIds: editing?.buyTogetherIds ?? [],
    };

    const saveError = saveProduct(product);
    if (saveError) {
      setError(saveError);
      return;
    }
    setDraft(emptyDraft());
    setNotice(editing ? 'Peça atualizada na loja.' : 'Peça cadastrada e publicada na loja.');
  };

  const onToggle = (id: string, flag: 'new' | 'promo', enabled: boolean) => {
    const flagError = setProductFlag(id, flag, enabled);
    setError(flagError ?? '');
    if (!flagError) setNotice('A vitrine foi atualizada.');
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">Catálogo</p>
        <h1 className="font-editorial mt-1 text-4xl font-medium text-[#2B2B2B]">Gerenciar Produtos</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E6E6E]">
          Cada peça salva aqui aparece na hora na vitrine, na busca e na página do produto.
        </p>
      </header>

      <form onSubmit={submit} className={cardClass}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl text-[#2B2B2B]">
            {editing ? 'Editar peça' : 'Nova peça'}
          </h2>
          {editing && (
            <button type="button" onClick={() => setDraft(emptyDraft())} className={ghostBtnClass}>
              Cancelar edição
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClass} htmlFor="product-name">Nome da peça</label>
            <input
              id="product-name"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              className={fieldClass}
              placeholder="Conjunto Chantilly Lumière"
            />
          </div>

          <div className="md:col-span-2">
            <span className={labelClass}>Categoria</span>
            <div className="flex flex-wrap gap-2">
              {EDITABLE_CATEGORIES.map((category) => {
                const active = draft.categories.includes(category.slug);
                return (
                  <button
                    key={category.slug}
                    type="button"
                    onClick={() => toggleCategory(category.slug)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                      active
                        ? 'border-[#C81E1E] bg-[#C81E1E] text-white'
                        : 'border-[#EAE6DF] bg-[#FAFAFA] text-[#2B2B2B]'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="price-original">Preço original</label>
            <input
              id="price-original"
              inputMode="decimal"
              value={draft.priceOriginal}
              onChange={(event) => setDraft({ ...draft, priceOriginal: event.target.value })}
              className={fieldClass}
              placeholder="249,90"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="price-promo">Preço promocional (opcional)</label>
            <input
              id="price-promo"
              inputMode="decimal"
              value={draft.pricePromo}
              onChange={(event) => setDraft({ ...draft, pricePromo: event.target.value })}
              className={fieldClass}
              placeholder="199,90"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="installments">Parcelamento</label>
            <select
              id="installments"
              value={draft.installments}
              onChange={(event) => setDraft({ ...draft, installments: event.target.value })}
              className={fieldClass}
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {count}x sem juros
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className={labelClass}>Tamanhos disponíveis</span>
            <div className="flex gap-2">
              {SIZE_OPTIONS.map((size) => {
                const active = draft.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`h-10 w-10 rounded-[10px] border text-sm font-semibold cursor-pointer ${
                      active
                        ? 'border-[#C5A059] bg-[#C5A059] text-white'
                        : 'border-[#EAE6DF] bg-white text-[#2B2B2B]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <span className={labelClass}>Cores</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((color) => {
                const selected = draft.colors.some((item) => item.name === color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    onClick={() =>
                      selected
                        ? setDraft({
                            ...draft,
                            colors: draft.colors.filter((item) => item.name !== color.name),
                          })
                        : addColor(color)
                    }
                    className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-xs cursor-pointer ${
                      selected ? 'border-[#C81E1E]' : 'border-[#EAE6DF]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                type="color"
                aria-label="Cor personalizada"
                value={customColorHex}
                onChange={(event) => setCustomColorHex(event.target.value)}
                className="h-10 w-12 cursor-pointer rounded-[8px] border border-[#EAE6DF] bg-white"
              />
              <input
                value={customColorName}
                onChange={(event) => setCustomColorName(event.target.value)}
                className={`${fieldClass} max-w-xs`}
                placeholder="Nome da cor"
              />
              <button
                type="button"
                className={ghostBtnClass}
                onClick={() => {
                  addColor({ name: customColorName, hex: customColorHex });
                  setCustomColorName('');
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar cor
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className={labelClass} htmlFor="description">Descrição detalhada</label>
            <textarea
              id="description"
              rows={4}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              className={fieldClass}
              placeholder="Conte o caimento, o tecido e o que torna a peça especial."
            />
          </div>

          <div className="md:col-span-2">
            <ImagePicker
              label="Fotos da peça"
              hint="Até 6 imagens. A primeira será a capa na vitrine."
              images={draft.images}
              multiple
              max={6}
              onChange={(images) => setDraft({ ...draft, images })}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#2B2B2B]">
            <input
              type="checkbox"
              checked={draft.isNew}
              onChange={(event) => setDraft({ ...draft, isNew: event.target.checked })}
              className="accent-[#C81E1E]"
            />
            Marcar como novidade
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-[#C81E1E]">{error}</p>}
        {notice && <p className="mt-4 text-sm text-[#2B2B2B]">{notice}</p>}

        <div className="mt-5">
          <button type="submit" className={primaryBtnClass}>
            {editing ? 'Salvar alterações' : 'Cadastrar peça'}
          </button>
        </div>
      </form>

      <section className={cardClass}>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-editorial text-2xl text-[#2B2B2B]">Peças cadastradas</h2>
          <span className="text-xs text-[#6E6E6E]">{products.length} no catálogo</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE6DF] text-[11px] tracking-[0.12em] text-[#6E6E6E] uppercase">
                <th className="py-2 pr-3 font-semibold">Peça</th>
                <th className="py-2 pr-3 font-semibold">Categoria</th>
                <th className="py-2 pr-3 font-semibold">Preço</th>
                <th className="py-2 pr-3 font-semibold">Novidade</th>
                <th className="py-2 pr-3 font-semibold">Promoção</th>
                <th className="py-2 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((product) => {
                const promo = product.categories.includes('promocoes');
                return (
                  <tr key={product.id} className="border-b border-[#F4F1EC]">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images[0]}
                          alt=""
                          className="h-14 w-11 rounded-[8px] object-cover bg-[#FAFAFA]"
                        />
                        <span className="font-medium text-[#2B2B2B]">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#6E6E6E]">
                      {product.categories
                        .filter((category) => category !== 'promocoes')
                        .map(categoryLabel)
                        .join(', ') || '—'}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-medium">{formatBRL(product.price)}</div>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <div className="text-xs text-[#6E6E6E] line-through">
                          {formatBRL(product.originalPrice)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        aria-label={`Novidade: ${product.name}`}
                        checked={Boolean(product.isNew)}
                        onChange={(event) => onToggle(product.id, 'new', event.target.checked)}
                        className="h-4 w-4 accent-[#C81E1E] cursor-pointer"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        aria-label={`Promoção: ${product.name}`}
                        checked={promo}
                        onChange={(event) => onToggle(product.id, 'promo', event.target.checked)}
                        className="h-4 w-4 accent-[#C81E1E] cursor-pointer"
                      />
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(draftFromProduct(product));
                            setError('');
                            setNotice('');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="rounded-[8px] border border-[#EAE6DF] p-2 text-[#2B2B2B] hover:border-[#C5A059] cursor-pointer"
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(product)}
                          className="rounded-[8px] border border-[#EAE6DF] p-2 text-[#C81E1E] hover:border-[#C81E1E] cursor-pointer"
                          aria-label={`Excluir ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2B2B]/40 p-4">
          <div className="w-full max-w-md rounded-[14px] border border-[#EAE6DF] bg-white p-6">
            <h3 className="font-editorial text-2xl text-[#2B2B2B]">Excluir peça</h3>
            <p className="mt-2 text-sm text-[#6E6E6E]">
              {pendingDelete.name} sai do catálogo e deixa de aparecer na loja.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className={ghostBtnClass} onClick={() => setPendingDelete(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className={primaryBtnClass}
                onClick={() => {
                  const deleteError = deleteProduct(pendingDelete.id);
                  setError(deleteError ?? '');
                  if (!deleteError) setNotice('Peça removida da loja.');
                  if (draft.id === pendingDelete.id) setDraft(emptyDraft());
                  setPendingDelete(null);
                }}
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
