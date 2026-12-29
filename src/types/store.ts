export type MainCategorySlug =
  | 'moda-intima'
  | 'moda-esportiva'
  | 'conjuntos'
  | 'lancamentos'
  | 'promocoes';

export type VisualCategorySlug =
  | 'lingeries'
  | 'tops-leggings'
  | 'pijamas'
  | 'bodys'
  | 'acessorios-fitness';

export type SizeOption = 'P' | 'M' | 'G' | 'GG' | 'Único';

export type SupportLevel = 'Leve' | 'Média' | 'Alta';

export type FabricType =
  | 'Renda Chantilly'
  | 'Cetim de Seda'
  | 'Poliamida Seamless'
  | 'Poliamida Power'
  | 'Modal Soft';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortTagline: string;
  categories: MainCategorySlug[];
  visualCategory: VisualCategorySlug;
  price: number;
  originalPrice?: number;
  maxInstallments?: number;
  isNew?: boolean;
  images: string[];
  colors: ProductColor[];
  sizes: SizeOption[];
  fabric: FabricType;
  supportLevel: SupportLevel;
  description: string;
  composition: string[];
  highlights: string[];
  care: string[];
  buyTogetherIds: string[];
}

export interface CartItem {
  id: string;
  product: Product;
  size: SizeOption;
  color: ProductColor;
  quantity: number;
}

export interface ShippingQuote {
  cep: string;
  regionLabel: string;
  standardPrice: number;
  standardDays: string;
  expressPrice: number;
  expressDays: string;
}

export interface FilterState {
  category: MainCategorySlug | VisualCategorySlug | 'todas';
  sizes: SizeOption[];
  colors: string[];
  fabrics: FabricType[];
  supportLevels: SupportLevel[];
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrderValue: number;
  expiresAt: string;
  active: boolean;
}

export interface HeroBannerItem {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageDesktop: string;
  imageMobile: string;
  imageAlt: string;
  active: boolean;
}

export interface SiteConfig {
  heroBanners: HeroBannerItem[];
}

export type PaymentMethod = 'pix' | 'credit' | 'boleto';

export type PaymentStatus = 'approved' | 'pending' | 'refused';

export interface OrderCustomer {
  fullName: string;
  email: string;
  phone: string;
  cpf: string;
}

export interface OrderAddress {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood?: string;
  city: string;
  state: string;
}

export interface OrderRecord {
  id: string;
  /** Data legível (dd/mm/aaaa) exibida na conta da cliente. */
  date: string;
  /** Data/hora ISO usada para ordenação e filtros do painel. */
  createdAt?: string;
  items: CartItem[];
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string | null;
  shippingCost?: number;
  shippingMethod?: 'standard' | 'express';
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  /** Número de parcelas (1 = à vista). */
  installments?: number;
  installmentValue?: number;
  status: string;
  cep: string;
  customer?: OrderCustomer;
  address?: OrderAddress;
}

