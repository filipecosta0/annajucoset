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

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
  sizeBought: SizeOption;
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
  isNew?: boolean;
  images: string[];
  colors: ProductColor[];
  sizes: SizeOption[];
  fabric: FabricType;
  supportLevel: SupportLevel;
  rating: number;
  reviewCount: number;
  description: string;
  composition: string[];
  highlights: string[];
  care: string[];
  buyTogetherIds: string[];
  reviews: ProductReview[];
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
