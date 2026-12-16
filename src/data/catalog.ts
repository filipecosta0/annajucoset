import type {
  Coupon,
  MainCategorySlug,
  Product,
  ShippingQuote,
  SiteConfig,
  VisualCategorySlug,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 299.9;
export const WELCOME_COUPON_CODE = 'ANNAJU10';
export const PIX_DISCOUNT_RATE = 0.05;

export const MAIN_CATEGORIES: {
  slug: MainCategorySlug;
  label: string;
  description: string;
}[] = [
  {
    slug: 'moda-intima',
    label: 'Moda Íntima',
    description: 'Rendas francesas, sedas leves e modelagem que abraça a pele.',
  },
  {
    slug: 'moda-esportiva',
    label: 'Moda Esportiva',
    description: 'Compressão inteligente, toque gelado e zero transparência.',
  },
  {
    slug: 'conjuntos',
    label: 'Conjuntos',
    description: 'Combinações coordenadas de alta sustentação e caimento impecável.',
  },
  {
    slug: 'lancamentos',
    label: 'Lançamentos',
    description: 'Peças recém-chegadas da nova coleção Atelier & Wellness.',
  },
  {
    slug: 'promocoes',
    label: 'Promoções',
    description: 'Seleção especial com condições exclusivas por tempo limitado.',
  },
];

export const VISUAL_CATEGORIES: {
  slug: VisualCategorySlug;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    slug: 'lingeries',
    title: 'Lingeries',
    subtitle: 'Renda Chantilly & Tule',
    image: '/images/prod-lingerie-ivory.jpg',
  },
  {
    slug: 'tops-leggings',
    title: 'Tops & Leggings',
    subtitle: 'Seamless & Alta Compressão',
    image: '/images/prod-fitness-champagne.jpg',
  },
  {
    slug: 'pijamas',
    title: 'Pijamas',
    subtitle: 'Toque de Seda & Modal',
    image: '/images/prod-lingerie-ivory-hover.jpg',
  },
  {
    slug: 'bodys',
    title: 'Bodys',
    subtitle: 'Sofisticação & Design',
    image: '/images/prod-body-red.jpg',
  },
  {
    slug: 'acessorios-fitness',
    title: 'Acessórios Fitness',
    subtitle: 'Bem-estar em Movimento',
    image: '/images/prod-accessories-fitness.jpg',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'aj-001',
    slug: 'conjunto-chantilly-lumiere-marfim',
    sku: 'AJ-INT-101',
    name: 'Conjunto Chantilly Lumière',
    shortTagline: 'Bralette triângulo em renda francesa com calcinha anatômica',
    categories: ['moda-intima', 'conjuntos', 'lancamentos'],
    visualCategory: 'lingeries',
    price: 249.9,
    isNew: true,
    images: [
      '/images/prod-lingerie-ivory.jpg',
      '/images/prod-lingerie-ivory-hover.jpg',
      '/images/prod-lingerie-bralette.jpg',
      '/images/prod-lingerie-brief.jpg',
    ],
    colors: [
      { name: 'Marfim Pérola', hex: '#F3EDE2' },
      { name: 'Champagne', hex: '#D8C3A5' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Renda Chantilly',
    supportLevel: 'Leve',
    description:
      'Desenhado para celebrar a naturalidade com delicadeza absoluta. O Conjunto Chantilly Lumière une renda floral importada de toque macio, alças acetinadas com regulagem e ferragens banhadas a ouro champagne hipoalergênico.',
    composition: [
      'Renda principal: 88% Poliamida, 12% Elastano',
      'Forro íntimo: 100% Algodão egípcio respirável',
      'Metais: Banho Ouro Champagne antialérgico',
    ],
    highlights: [
      'Sem aro e sem bojo rígido: conforto imperceptível ao vestir',
      'Alças em cetim elástico com ajuste fino',
      'Acabamento em bico de renda que não marca sob roupas leves',
    ],
    care: [
      'Lavar à mão com sabão neutro em água fria',
      'Não torcer e secar à sombra em superfície plana',
    ],
    buyTogetherIds: ['aj-002', 'aj-006'],
  },
  {
    id: 'aj-002',
    slug: 'body-rendez-vous-rubi',
    sku: 'AJ-INT-204',
    name: 'Body Rendez-Vous Renda Rubi',
    shortTagline: 'Body estruturado em renda floral e tule transparente com aro',
    categories: ['moda-intima', 'lancamentos'],
    visualCategory: 'bodys',
    price: 319.9,
    isNew: true,
    images: [
      '/images/prod-body-red.jpg',
      '/images/prod-body-red-detail.jpg',
      '/images/concept-atelier.jpg',
    ],
    colors: [
      { name: 'Vermelho Rubi', hex: '#B91C24' },
      { name: 'Marfim Pérola', hex: '#F3EDE2' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Renda Chantilly',
    supportLevel: 'Média',
    description:
      'Peça statement do nosso atelier. O Body Rendez-Vous combina bojo anatômico com aro de sustentação média, recortes estratégicos em tule illusion e renda rubi exclusiva que valoriza a silhueta tanto na intimidade quanto em composições outwear com alfaiataria.',
    composition: [
      'Renda e tule: 86% Poliamida, 14% Elastano',
      'Forro fundo: 100% Algodão macio',
      'Fecho inferior com três níveis de regulagem',
    ],
    highlights: [
      'Aro flexível que modela sem comprimir',
      'Laterais em tule duplo de alta elasticidade',
      'Ideal para usar aparente sob blazer de linho ou seda',
    ],
    care: [
      'Lavar separadamente à mão',
      'Não passar a ferro e evitar alvejantes',
    ],
    buyTogetherIds: ['aj-001', 'aj-007'],
  },
  {
    id: 'aj-003',
    slug: 'conjunto-sculpt-ribbed-champagne',
    sku: 'AJ-FIT-301',
    name: 'Conjunto Sculpt Ribbed Champagne',
    shortTagline: 'Top nadador canelado e legging cintura alta sem costura',
    categories: ['moda-esportiva', 'conjuntos', 'lancamentos'],
    visualCategory: 'tops-leggings',
    price: 349.9,
    isNew: true,
    images: [
      '/images/prod-fitness-champagne.jpg',
      '/images/prod-fitness-champagne-detail.jpg',
      '/images/prod-fitness-champagne-top.jpg',
      '/images/prod-fitness-champagne-legging.jpg',
    ],
    colors: [
      { name: 'Champagne', hex: '#D8C3A5' },
      { name: 'Grafite Absoluto', hex: '#383B3E' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Seamless',
    supportLevel: 'Média',
    description:
      'Inspirado na leveza do pilates e na força do movimento contínuo. Desenvolvido em tecnologia Seamless 3D com trama canelada respirável, cós anatômico de dupla compressão que não enrola e toque sedoso segunda pele.',
    composition: [
      '90% Poliamida tecnológica Emana®, 10% Elastano',
      'Proteção UV50+ permanente',
      'Fio homologado com secagem rápida Dry-Flow',
    ],
    highlights: [
      'Zero transparência mesmo em agachamentos profundos',
      'Cós alto modelador sem costuras laterais',
      'Bojo removível respirável no top',
    ],
    care: [
      'Lavagem em ciclo delicado até 30°C',
      'Secar à sombra; não usar amaciante',
    ],
    buyTogetherIds: ['aj-005', 'aj-011'],
  },
  {
    id: 'aj-004',
    slug: 'conjunto-power-pro-grafite',
    sku: 'AJ-FIT-308',
    name: 'Conjunto Power Pro Grafite',
    shortTagline: 'Top alta sustentação + legging compressão com bolso lateral',
    categories: ['moda-esportiva', 'conjuntos', 'promocoes'],
    visualCategory: 'tops-leggings',
    price: 319.9,
    originalPrice: 389.9,
    images: [
      '/images/prod-fitness-charcoal.jpg',
      '/images/prod-fitness-charcoal-detail.jpg',
      '/images/prod-fitness-charcoal-top.jpg',
      '/images/prod-fitness-charcoal-legging.jpg',
    ],
    colors: [
      { name: 'Grafite Absoluto', hex: '#383B3E' },
      { name: 'Champagne', hex: '#D8C3A5' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Power',
    supportLevel: 'Alta',
    description:
      'Projetado para treinos de alto impacto e corrida. Tecido de compressão graduada que reduz a fadiga muscular, com recortes que alongam a silhueta e bolso discreto integrado para celular ou chave.',
    composition: [
      '78% Poliamida de alta tenacidade, 22% Elastano Black Lycra®',
      'Costuras planas antifricção (flatlock)',
    ],
    highlights: [
      'Sustentação nível Alta ideal para corrida e HIIT',
      'Bolsos laterais invisíveis na legging',
      'Toque frio e controle térmico constante',
    ],
    care: [
      'Lavar do avesso em ciclo suave',
      'Não passar e não limpar a seco',
    ],
    buyTogetherIds: ['aj-005', 'aj-012'],
  },
  {
    id: 'aj-005',
    slug: 'kit-wellness-atelier-champagne',
    sku: 'AJ-ACC-401',
    name: 'Kit Wellness Atelier Champagne',
    shortTagline: 'Garrafa térmica inox, tapete yoga suede & meias pilates grip',
    categories: ['moda-esportiva', 'lancamentos'],
    visualCategory: 'acessorios-fitness',
    price: 279.9,
    isNew: true,
    images: [
      '/images/prod-accessories-fitness.jpg',
      '/images/prod-bottle-champagne.jpg',
      '/images/prod-mat-sand.jpg',
    ],
    colors: [
      { name: 'Areia Mineral', hex: '#D4C7B4' },
      { name: 'Champagne', hex: '#D8C3A5' },
    ],
    sizes: ['Único'],
    fabric: 'Modal Soft',
    supportLevel: 'Leve',
    description:
      'Eleve o seu ritual de treino e autocuidado. Inclui garrafa térmica parede dupla (conserva 24h gelado), tapete ecológico de alta aderência com alça em algodão cru e par de meias caneladas com pontos antiderrapantes em silicone.',
    composition: [
      'Garrafa: Aço Inox 304 livre de BPA (500 ml)',
      'Tapete: Borracha natural + topo suede vegano (183x66cm)',
      'Meias: 80% Algodão penteado, 18% Poliamida, 2% Elastano',
    ],
    highlights: [
      'Estética minimalista coordenada com os conjuntos fitness',
      'Aderência superior para Yoga, Barre e Pilates',
      'Embalagem presenteável Annaju Closet',
    ],
    care: [
      'Higienizar o tapete com pano úmido após a prática',
      'Lavar a garrafa com escova macia e sabão neutro',
    ],
    buyTogetherIds: ['aj-003', 'aj-004'],
  },
  {
    id: 'aj-006',
    slug: 'pijama-seda-atelier-champagne',
    sku: 'AJ-INT-118',
    name: 'Pijama Cetim de Seda Atelier',
    shortTagline: 'Camisete com alças reguláveis e short com acabamento em renda',
    categories: ['moda-intima', 'conjuntos', 'promocoes'],
    visualCategory: 'pijamas',
    price: 239.9,
    originalPrice: 289.9,
    images: [
      '/images/prod-lingerie-ivory-hover.jpg',
      '/images/prod-lingerie-ivory.jpg',
      '/images/concept-atelier.jpg',
    ],
    colors: [
      { name: 'Marfim Pérola', hex: '#F3EDE2' },
      { name: 'Champagne', hex: '#D8C3A5' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Cetim de Seda',
    supportLevel: 'Leve',
    description:
      'Pensado para noites serenas e manhãs iluminadas. O Pijama Atelier une o frescor fluido do cetim toque de seda aos detalhes em renda Chantilly aplicados manualmente e reguladores banhados a ouro champagne.',
    composition: [
      '96% Poliéster toque seda acetinada, 4% Elastano',
      'Aplicação de renda: 90% Poliamida, 10% Elastano',
    ],
    highlights: [
      'Fluidez leve que acompanha o corpo sem marcar',
      'Cintura com elástico suave revestido em cetim',
      'Metais antioxidantes em dourado champagne',
    ],
    care: [
      'Lavar no saquinho protetor em modo delicado',
      'Passar em temperatura mínima pelo avesso',
    ],
    buyTogetherIds: ['aj-001', 'aj-002'],
  },
  {
    id: 'aj-007',
    slug: 'bralette-chantilly-essence-marfim',
    sku: 'AJ-INT-109',
    name: 'Bralette Chantilly Essence',
    shortTagline: 'Sutiã bralette sem aro com base alongada em renda macia',
    categories: ['moda-intima', 'promocoes'],
    visualCategory: 'lingeries',
    price: 139.9,
    originalPrice: 179.9,
    images: [
      '/images/prod-lingerie-bralette.jpg',
      '/images/prod-lingerie-ivory-hover.jpg',
    ],
    colors: [
      { name: 'Marfim Pérola', hex: '#F3EDE2' },
      { name: 'Rosé Sutil', hex: '#E3C3BD' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Renda Chantilly',
    supportLevel: 'Leve',
    description:
      'Delicadeza atemporal para o dia a dia. Base alongada em elástico suave que oferece sustentação gentil sem a necessidade de aros metálicos.',
    composition: ['88% Poliamida, 12% Elastano', 'Forro busto em tule macio'],
    highlights: [
      'Decote V valorizador com recortes anatômicos',
      'Fecho traseiro com 3 colchetes macios',
    ],
    care: ['Lavar à mão com água fria', 'Secar à sombra'],
    buyTogetherIds: ['aj-008', 'aj-001'],
  },
  {
    id: 'aj-008',
    slug: 'calcinha-string-chantilly-essence',
    sku: 'AJ-INT-110',
    name: 'Calcinha Tanga Chantilly Essence',
    shortTagline: 'Modelagem anatômica em renda italiana com forro 100% algodão',
    categories: ['moda-intima'],
    visualCategory: 'lingeries',
    price: 79.9,
    images: [
      '/images/prod-lingerie-brief.jpg',
      '/images/prod-lingerie-ivory.jpg',
    ],
    colors: [
      { name: 'Marfim Pérola', hex: '#F3EDE2' },
      { name: 'Champagne', hex: '#D8C3A5' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Renda Chantilly',
    supportLevel: 'Leve',
    description:
      'Laterais confortáveis em renda elástica de bico delicado que não aperta e não marca sob tecidos fluidos.',
    composition: ['88% Poliamida, 12% Elastano', 'Forro: 100% Algodão'],
    highlights: ['Zero marcação sob peças claras', 'Laterais macias anatômicas'],
    care: ['Lavar à mão com sabão neutro'],
    buyTogetherIds: ['aj-007', 'aj-006'],
  },
  {
    id: 'aj-009',
    slug: 'top-sculpt-ribbed-champagne',
    sku: 'AJ-FIT-312',
    name: 'Top Sculpt Ribbed Champagne',
    shortTagline: 'Top nadador canelado de média sustentação com toque segunda pele',
    categories: ['moda-esportiva', 'lancamentos'],
    visualCategory: 'tops-leggings',
    price: 159.9,
    isNew: true,
    images: [
      '/images/prod-fitness-champagne-top.jpg',
      '/images/prod-fitness-champagne-detail.jpg',
    ],
    colors: [
      { name: 'Champagne', hex: '#D8C3A5' },
      { name: 'Grafite Absoluto', hex: '#383B3E' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Seamless',
    supportLevel: 'Média',
    description:
      'Decote arredondado elegante com costas nadador anatômicas que dão total liberdade aos ombros durante práticas de yoga, pilates e musculação.',
    composition: ['90% Poliamida Seamless, 10% Elastano'],
    highlights: ['Bojo removível', 'Cós largo anatômico'],
    care: ['Lavagem suave à máquina até 30°C'],
    buyTogetherIds: ['aj-010', 'aj-005'],
  },
  {
    id: 'aj-010',
    slug: 'legging-sculpt-ribbed-champagne',
    sku: 'AJ-FIT-313',
    name: 'Legging Sculpt Cintura Alta',
    shortTagline: 'Legging seamless compressiva com cós anatômico zero transparência',
    categories: ['moda-esportiva'],
    visualCategory: 'tops-leggings',
    price: 219.9,
    images: [
      '/images/prod-fitness-champagne-legging.jpg',
      '/images/prod-fitness-champagne-detail.jpg',
    ],
    colors: [
      { name: 'Champagne', hex: '#D8C3A5' },
      { name: 'Areia Mineral', hex: '#D4C7B4' },
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Seamless',
    supportLevel: 'Média',
    description:
      'Modelagem inteligente sem costura lateral que acompanha cada movimento sem enrolar o cós. Acabamento fosco sofisticado.',
    composition: ['90% Poliamida Seamless, 10% Elastano'],
    highlights: ['Zero transparência', 'Cós alto com compressão suave'],
    care: ['Secar à sombra'],
    buyTogetherIds: ['aj-009', 'aj-005'],
  },
  {
    id: 'aj-011',
    slug: 'top-power-pro-alta-sustentacao',
    sku: 'AJ-FIT-320',
    name: 'Top Power Pro Alta Sustentação',
    shortTagline: 'Top esportivo estruturado para corrida, funcional e alto impacto',
    categories: ['moda-esportiva', 'promocoes'],
    visualCategory: 'tops-leggings',
    price: 149.9,
    originalPrice: 189.9,
    images: [
      '/images/prod-fitness-charcoal-top.jpg',
      '/images/prod-fitness-charcoal-detail.jpg',
    ],
    colors: [{ name: 'Grafite Absoluto', hex: '#383B3E' }],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Power',
    supportLevel: 'Alta',
    description:
      'Sustentação firme e segura com recortes que dispersam o calor corporal. Ideal para mulheres que exigem performance com estética limpa.',
    composition: ['78% Poliamida, 22% Elastano Black Lycra®'],
    highlights: ['Nível máximo de firmeza', 'Secagem ultra-rápida'],
    care: ['Lavar à máquina no modo delicado'],
    buyTogetherIds: ['aj-012', 'aj-005'],
  },
  {
    id: 'aj-012',
    slug: 'legging-power-pro-compressao',
    sku: 'AJ-FIT-321',
    name: 'Legging Power Pro Compressão',
    shortTagline: 'Legging de alta compressão com bolsos laterais invisíveis',
    categories: ['moda-esportiva', 'promocoes'],
    visualCategory: 'tops-leggings',
    price: 199.9,
    originalPrice: 249.9,
    images: [
      '/images/prod-fitness-charcoal-legging.jpg',
      '/images/prod-fitness-charcoal-detail.jpg',
    ],
    colors: [{ name: 'Grafite Absoluto', hex: '#383B3E' }],
    sizes: ['P', 'M', 'G', 'GG'],
    fabric: 'Poliamida Power',
    supportLevel: 'Alta',
    description:
      'Compressão graduada que estabiliza a musculatura durante treinos intensos, com dois bolsos ergonômicos integrados às laterais.',
    composition: ['78% Poliamida, 22% Elastano Black Lycra®'],
    highlights: ['Bolsos laterais profundos', 'Proteção solar UV50+'],
    care: ['Lavar do avesso com água fria'],
    buyTogetherIds: ['aj-011', 'aj-005'],
  },
];

export const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'cp-annaju10',
    code: 'ANNAJU10',
    discountType: 'percent',
    value: 10,
    minOrderValue: 0,
    expiresAt: '2027-12-31',
    active: true,
  },
  {
    id: 'cp-bemvinda',
    code: 'BEMVINDA10',
    discountType: 'percent',
    value: 10,
    minOrderValue: 150,
    expiresAt: '2027-12-31',
    active: true,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  topBar: {
    active: true,
    leftText: 'Curadoria em Moda Íntima & Esportiva',
    messages: [
      'Frete Grátis acima de R$ 299,90 • Até 6x sem juros • 5% OFF no Pix',
      '1ª Troca Grátis em até 30 dias • Envio rápido em 24h úteis',
    ],
    ctaText: 'Ganhe 10% OFF',
  },
  heroBanners: [
    {
      id: 'lingerie',
      eyebrow: 'Coleção Atelier Intimates',
      title: 'A Arte da Leveza Feminina',
      subtitle:
        'Rendas francesas Chantilly, cetim toque de seda e modelagem anatômica pensada para envolver a pele com sofisticação.',
      ctaLabel: 'Explorar Coleção',
      ctaHref: '/colecao/moda-intima',
      secondaryLabel: 'Ver Conjuntos',
      secondaryHref: '/colecao/conjuntos',
      imageDesktop: '/images/hero-lingerie.jpg',
      imageMobile: '/images/hero-lingerie.jpg',
      imageAlt: 'Renda francesa marfim e malha champagne do atelier Annaju Closet',
      active: true,
    },
    {
      id: 'fitness',
      eyebrow: 'Performance & Wellness',
      title: 'Movimento em Plena Harmonia',
      subtitle:
        'Tecnologia seamless e alta compressão com zero transparência. Peças esportivas desenhadas para o ritmo elegante do seu dia.',
      ctaLabel: 'Explorar Coleção',
      ctaHref: '/colecao/moda-esportiva',
      secondaryLabel: 'Lançamentos Fitness',
      secondaryHref: '/colecao/lancamentos',
      imageDesktop: '/images/hero-fitness.jpg',
      imageMobile: '/images/hero-fitness.jpg',
      imageAlt: 'Campanha moda esportiva feminina Annaju Closet em estúdio iluminado',
      active: true,
    },
  ],
};

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function matchCoupon(coupons: Coupon[], rawCode: string): Coupon | undefined {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return undefined;
  return coupons.find((coupon) => coupon.code.trim().toUpperCase() === normalized);
}

export function formatCouponOff(coupon: Coupon): string {
  if (coupon.discountType === 'percent') return `${coupon.value}% OFF`;
  return `${formatBRL(coupon.value)} OFF`;
}

export function explainCouponRejection(coupon: Coupon, subtotal: number): string | null {
  if (!coupon.active) return 'Este cupom está desativado.';
  if (coupon.expiresAt) {
    const end = new Date(`${coupon.expiresAt}T23:59:59`);
    if (!Number.isNaN(end.getTime()) && end.getTime() < Date.now()) {
      return 'Este cupom expirou.';
    }
  }
  if (coupon.minOrderValue > 0 && subtotal < coupon.minOrderValue) {
    return `Válido para compras a partir de ${formatBRL(coupon.minOrderValue)}.`;
  }
  if (coupon.discountType === 'percent' && (coupon.value <= 0 || coupon.value > 100)) {
    return 'Cupom com percentual inválido.';
  }
  if (coupon.discountType === 'fixed' && coupon.value <= 0) {
    return 'Cupom com valor inválido.';
  }
  return null;
}

export function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (explainCouponRejection(coupon, subtotal)) return 0;
  const raw =
    coupon.discountType === 'percent' ? subtotal * (coupon.value / 100) : coupon.value;
  return Math.round(Math.min(subtotal, Math.max(0, raw)) * 100) / 100;
}

export function formatInstallment(value: number, installments = 6): string {
  return `${installments}x de ${formatBRL(value / installments)} sem juros`;
}

export function calculateDiscountPct(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function calculateShippingByCep(rawCep: string): ShippingQuote | null {
  const digits = rawCep.replace(/\D/g, '');
  if (digits.length !== 8) return null;

  const formattedCep = `${digits.slice(0, 5)}-${digits.slice(5)}`;
  const firstDigit = Number(digits[0]);

  if (firstDigit === 0 || firstDigit === 1) {
    return {
      cep: formattedCep,
      regionLabel: 'São Paulo & Grande SP',
      standardPrice: 14.9,
      standardDays: '2 a 3 dias úteis',
      expressPrice: 24.9,
      expressDays: '1 dia útil (Entrega Expressa)',
    };
  }
  if (firstDigit === 2 || firstDigit === 3) {
    return {
      cep: formattedCep,
      regionLabel: 'Sudeste (RJ / MG / ES)',
      standardPrice: 19.9,
      standardDays: '3 a 4 dias úteis',
      expressPrice: 32.9,
      expressDays: '1 a 2 dias úteis',
    };
  }
  if (firstDigit === 8 || firstDigit === 9) {
    return {
      cep: formattedCep,
      regionLabel: 'Região Sul',
      standardPrice: 22.9,
      standardDays: '4 a 5 dias úteis',
      expressPrice: 36.9,
      expressDays: '2 dias úteis',
    };
  }
  if (firstDigit === 7) {
    return {
      cep: formattedCep,
      regionLabel: 'Centro-Oeste',
      standardPrice: 25.9,
      standardDays: '4 a 6 dias úteis',
      expressPrice: 41.9,
      expressDays: '2 a 3 dias úteis',
    };
  }
  return {
    cep: formattedCep,
    regionLabel: 'Norte / Nordeste',
    standardPrice: 29.9,
    standardDays: '5 a 8 dias úteis',
    expressPrice: 46.9,
    expressDays: '3 a 4 dias úteis',
  };
}
