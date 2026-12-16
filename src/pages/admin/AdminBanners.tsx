import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import type { HeroBannerItem, TopBarConfig } from '../../types/store';
import { ImagePicker } from './ImagePicker';
import { cardClass, fieldClass, ghostBtnClass, labelClass, primaryBtnClass } from './ui';

const emptyBanner = (): HeroBannerItem => ({
  id: `banner-${Date.now().toString(36)}`,
  eyebrow: 'Coleção Atelier Intimates',
  title: '',
  subtitle: '',
  ctaLabel: 'Explorar Coleção',
  ctaHref: '/colecao',
  secondaryLabel: '',
  secondaryHref: '',
  imageDesktop: '',
  imageMobile: '',
  imageAlt: '',
  active: true,
});

export const AdminBanners: React.FC = () => {
  const { siteConfig, updateTopBar, saveBanner, deleteBanner } = useCatalog();
  const [topBar, setTopBar] = useState<TopBarConfig>(siteConfig.topBar);
  const [banner, setBanner] = useState<HeroBannerItem>(emptyBanner);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const saveBar = (event: React.FormEvent) => {
    event.preventDefault();
    const messages = topBar.messages.map((item) => item.trim()).filter(Boolean);
    if (messages.length === 0) {
      setError('Escreva ao menos um aviso para a barra do topo.');
      setNotice('');
      return;
    }
    const saveError = updateTopBar({ ...topBar, messages, leftText: topBar.leftText.trim(), ctaText: topBar.ctaText.trim() });
    setError(saveError ?? '');
    setNotice(saveError ? '' : 'A barra de avisos da loja foi atualizada.');
  };

  const submitBanner = (event: React.FormEvent) => {
    event.preventDefault();
    if (!banner.title.trim()) {
      setError('Informe o título do banner.');
      setNotice('');
      return;
    }
    if (!banner.eyebrow.trim()) {
      setError('Informe o subtítulo do banner.');
      setNotice('');
      return;
    }
    if (!banner.ctaHref.trim()) {
      setError('Informe o link de destino.');
      setNotice('');
      return;
    }
    if (!banner.imageDesktop) {
      setError('Envie a imagem do banner para desktop.');
      setNotice('');
      return;
    }
    const next: HeroBannerItem = {
      ...banner,
      title: banner.title.trim(),
      eyebrow: banner.eyebrow.trim(),
      subtitle: banner.subtitle.trim(),
      ctaHref: banner.ctaHref.trim(),
      imageMobile: banner.imageMobile || banner.imageDesktop,
      imageAlt: banner.title.trim(),
      ctaLabel: banner.ctaLabel.trim() || 'Explorar Coleção',
    };
    const saveError = saveBanner(next);
    setError(saveError ?? '');
    if (!saveError) {
      setNotice('Banner publicado na página inicial.');
      setBanner(emptyBanner());
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">Vitrine</p>
        <h1 className="font-editorial mt-1 text-4xl font-medium text-[#2B2B2B]">Anúncios e Banners</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E6E6E]">
          Os textos do topo e os banners da home mudam na loja assim que você salva.
        </p>
      </header>

      <form onSubmit={saveBar} className={cardClass}>
        <h2 className="font-editorial text-2xl text-[#2B2B2B]">Barra de avisos</h2>
        <p className="mt-1 text-sm text-[#6E6E6E]">Os textos abaixo se revezam no topo da loja.</p>
        <div className="mt-5 space-y-3">
          {topBar.messages.map((message, index) => (
            <div key={index} className="flex gap-2">
              <input
                aria-label={`Aviso ${index + 1}`}
                value={message}
                onChange={(event) => {
                  const messages = [...topBar.messages];
                  messages[index] = event.target.value;
                  setTopBar({ ...topBar, messages });
                }}
                className={fieldClass}
                placeholder="Frete Grátis acima de R$ 299,90"
              />
              <button
                type="button"
                className={ghostBtnClass}
                onClick={() =>
                  setTopBar({
                    ...topBar,
                    messages: topBar.messages.filter((_, messageIndex) => messageIndex !== index),
                  })
                }
              >
                Remover
              </button>
            </div>
          ))}
          <button
            type="button"
            className={ghostBtnClass}
            onClick={() => setTopBar({ ...topBar, messages: [...topBar.messages, ''] })}
          >
            Adicionar aviso
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="bar-left">Texto à esquerda</label>
            <input
              id="bar-left"
              value={topBar.leftText}
              onChange={(event) => setTopBar({ ...topBar, leftText: event.target.value })}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="bar-cta">Texto do convite</label>
            <input
              id="bar-cta"
              value={topBar.ctaText}
              onChange={(event) => setTopBar({ ...topBar, ctaText: event.target.value })}
              className={fieldClass}
            />
          </div>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={topBar.active}
            onChange={(event) => setTopBar({ ...topBar, active: event.target.checked })}
            className="accent-[#C81E1E]"
          />
          Exibir barra de avisos
        </label>
        <button type="submit" className={`${primaryBtnClass} mt-5`}>
          Salvar barra de avisos
        </button>
      </form>

      <form onSubmit={submitBanner} className={cardClass}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl text-[#2B2B2B]">
            {siteConfig.heroBanners.some((item) => item.id === banner.id) ? 'Editar banner' : 'Novo banner'}
          </h2>
          {siteConfig.heroBanners.some((item) => item.id === banner.id) && (
            <button type="button" className={ghostBtnClass} onClick={() => setBanner(emptyBanner())}>
              Cancelar
            </button>
          )}
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="banner-title">Título</label>
            <input
              id="banner-title"
              value={banner.title}
              onChange={(event) => setBanner({ ...banner, title: event.target.value })}
              className={fieldClass}
              placeholder="A Arte da Leveza Feminina"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="banner-sub">Subtítulo (ex: Coleção Atelier Intimates)</label>
            <input
              id="banner-sub"
              value={banner.eyebrow}
              onChange={(event) => setBanner({ ...banner, eyebrow: event.target.value })}
              className={fieldClass}
              placeholder="Coleção Atelier Intimates"
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass} htmlFor="banner-copy">Texto de apoio (opcional)</label>
            <textarea
              id="banner-copy"
              rows={3}
              value={banner.subtitle}
              onChange={(event) => setBanner({ ...banner, subtitle: event.target.value })}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="banner-link">Link de destino</label>
            <input
              id="banner-link"
              value={banner.ctaHref}
              onChange={(event) => setBanner({ ...banner, ctaHref: event.target.value })}
              className={fieldClass}
              placeholder="/colecao/moda-intima"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="banner-cta">Texto do botão</label>
            <input
              id="banner-cta"
              value={banner.ctaLabel}
              onChange={(event) => setBanner({ ...banner, ctaLabel: event.target.value })}
              className={fieldClass}
            />
          </div>
          <ImagePicker
            label="Banner desktop"
            hint="Imagem larga da home."
            images={banner.imageDesktop ? [banner.imageDesktop] : []}
            onChange={(images) => setBanner({ ...banner, imageDesktop: images[0] ?? '' })}
          />
          <ImagePicker
            label="Banner mobile"
            hint="Se ficar vazio, a loja usa a imagem de desktop."
            images={banner.imageMobile ? [banner.imageMobile] : []}
            onChange={(images) => setBanner({ ...banner, imageMobile: images[0] ?? '' })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={banner.active}
              onChange={(event) => setBanner({ ...banner, active: event.target.checked })}
              className="accent-[#C81E1E]"
            />
            Banner ativo na home
          </label>
        </div>
        <button type="submit" className={`${primaryBtnClass} mt-5`}>
          Publicar banner
        </button>
      </form>

      <section className={cardClass}>
        <h2 className="font-editorial text-2xl text-[#2B2B2B]">Banners da home</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {siteConfig.heroBanners.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-[12px] border border-[#EAE6DF]">
              <img src={item.imageDesktop} alt="" className="h-36 w-full object-cover" />
              <div className="space-y-1 p-4">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#C5A059] uppercase">
                  {item.eyebrow}
                </p>
                <h3 className="font-editorial text-2xl text-[#2B2B2B]">{item.title}</h3>
                <p className="text-xs text-[#6E6E6E]">{item.active ? 'Ativo' : 'Oculto'} · {item.ctaHref}</p>
                <div className="flex gap-2 pt-2">
                  <button type="button" className={ghostBtnClass} onClick={() => setBanner(item)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    aria-label={`Excluir banner ${item.title}`}
                    className="rounded-[10px] border border-[#EAE6DF] p-2.5 text-[#C81E1E] cursor-pointer"
                    onClick={() => {
                      const deleteError = deleteBanner(item.id);
                      setError(deleteError ?? '');
                      if (!deleteError) setNotice('Banner removido da home.');
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {(error || notice) && (
        <p className={`text-sm ${error ? 'text-[#C81E1E]' : 'text-[#2B2B2B]'}`}>{error || notice}</p>
      )}
    </div>
  );
};
