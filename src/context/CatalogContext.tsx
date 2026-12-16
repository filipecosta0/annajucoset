import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_COUPONS, DEFAULT_SITE_CONFIG, PRODUCTS } from '../data/catalog';
import type {
  Coupon,
  HeroBannerItem,
  MainCategorySlug,
  Product,
  SiteConfig,
  TopBarConfig,
} from '../types/store';

const STORAGE_KEYS = {
  products: 'annaju_catalog_products_v1',
  coupons: 'annaju_catalog_coupons_v1',
  site: 'annaju_catalog_site_v1',
};

interface CatalogContextValue {
  products: Product[];
  coupons: Coupon[];
  siteConfig: SiteConfig;
  saveProduct: (product: Product) => string | null;
  deleteProduct: (id: string) => string | null;
  setProductFlag: (id: string, flag: 'new' | 'promo', enabled: boolean) => string | null;
  applyCategoryDiscount: (
    category: MainCategorySlug | 'todas',
    discountType: 'percent' | 'fixed',
    value: number
  ) => { error: string | null; updated: number };
  saveCoupon: (coupon: Coupon) => string | null;
  deleteCoupon: (id: string) => string | null;
  updateTopBar: (topBar: TopBarConfig) => string | null;
  saveBanner: (banner: HeroBannerItem) => string | null;
  deleteBanner: (id: string) => string | null;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

function readStored<T>(key: string, fallback: T, accept: (value: unknown) => value is T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return accept(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function isProductList(value: unknown): value is Product[] {
  return Array.isArray(value);
}

function isCouponList(value: unknown): value is Coupon[] {
  return Array.isArray(value);
}

function isSiteConfig(value: unknown): value is SiteConfig {
  if (!value || typeof value !== 'object') return false;
  const site = value as SiteConfig;
  return Boolean(site.topBar) && Array.isArray(site.heroBanners);
}

function normalizeSite(config: SiteConfig): SiteConfig {
  const messages = (config.topBar.messages ?? []).map((item) => item.trim()).filter(Boolean);
  return {
    topBar: {
      active: config.topBar.active !== false,
      leftText: config.topBar.leftText || DEFAULT_SITE_CONFIG.topBar.leftText,
      messages: messages.length > 0 ? messages : DEFAULT_SITE_CONFIG.topBar.messages,
      ctaText: config.topBar.ctaText || DEFAULT_SITE_CONFIG.topBar.ctaText,
    },
    heroBanners: config.heroBanners.length > 0 ? config.heroBanners : DEFAULT_SITE_CONFIG.heroBanners,
  };
}

function persist(key: string, value: unknown): string | null {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return null;
  } catch {
    return 'Não foi possível salvar. O armazenamento do navegador está cheio — use fotos mais leves.';
  }
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStored(STORAGE_KEYS.products, PRODUCTS, isProductList)
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    readStored(STORAGE_KEYS.coupons, DEFAULT_COUPONS, isCouponList)
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() =>
    normalizeSite(readStored(STORAGE_KEYS.site, DEFAULT_SITE_CONFIG, isSiteConfig))
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.products && event.newValue) {
        try {
          const parsed: unknown = JSON.parse(event.newValue);
          if (isProductList(parsed)) setProducts(parsed);
        } catch {
          // ignore malformed updates from another tab
        }
      }
      if (event.key === STORAGE_KEYS.coupons && event.newValue) {
        try {
          const parsed: unknown = JSON.parse(event.newValue);
          if (isCouponList(parsed)) setCoupons(parsed);
        } catch {
          // ignore
        }
      }
      if (event.key === STORAGE_KEYS.site && event.newValue) {
        try {
          const parsed: unknown = JSON.parse(event.newValue);
          if (isSiteConfig(parsed)) setSiteConfig(normalizeSite(parsed));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const saveProduct = (product: Product) => {
    const next = products.some((item) => item.id === product.id)
      ? products.map((item) => (item.id === product.id ? product : item))
      : [product, ...products];
    const error = persist(STORAGE_KEYS.products, next);
    if (!error) setProducts(next);
    return error;
  };

  const deleteProduct = (id: string) => {
    const next = products.filter((item) => item.id !== id);
    const error = persist(STORAGE_KEYS.products, next);
    if (!error) setProducts(next);
    return error;
  };

  const setProductFlag = (id: string, flag: 'new' | 'promo', enabled: boolean) => {
    const next = products.map((product) => {
      if (product.id !== id) return product;
      if (flag === 'new') return { ...product, isNew: enabled };
      const categories: MainCategorySlug[] = product.categories.filter(
        (category): category is MainCategorySlug => category !== 'promocoes'
      );
      if (enabled) categories.push('promocoes');
      return { ...product, categories };
    });
    const error = persist(STORAGE_KEYS.products, next);
    if (!error) setProducts(next);
    return error;
  };

  const applyCategoryDiscount = (
    category: MainCategorySlug | 'todas',
    discountType: 'percent' | 'fixed',
    value: number
  ) => {
    let updated = 0;
    const next = products.map((product) => {
      const inCategory = category === 'todas' || product.categories.includes(category);
      if (!inCategory) return product;
      const base =
        product.originalPrice && product.originalPrice > product.price
          ? product.originalPrice
          : product.price;
      const discounted =
        discountType === 'percent' ? base * (1 - value / 100) : base - value;
      const price = Math.round(discounted * 100) / 100;
      if (price <= 0 || price >= base) return product;
      updated += 1;
      const categories = product.categories.includes('promocoes')
        ? product.categories
        : [...product.categories, 'promocoes' as const];
      return {
        ...product,
        price,
        originalPrice: base,
        categories,
      };
    });

    if (updated === 0) {
      return { error: 'Nenhuma peça desta categoria pôde receber esse desconto.', updated: 0 };
    }
    const error = persist(STORAGE_KEYS.products, next);
    if (!error) setProducts(next);
    return { error, updated: error ? 0 : updated };
  };

  const saveCoupon = (coupon: Coupon) => {
    const code = coupon.code.trim().toUpperCase();
    const nextCoupon = { ...coupon, code };
    const duplicate = coupons.some(
      (item) => item.id !== nextCoupon.id && item.code.trim().toUpperCase() === code
    );
    if (duplicate) return 'Já existe um cupom com este código.';
    const next = coupons.some((item) => item.id === nextCoupon.id)
      ? coupons.map((item) => (item.id === nextCoupon.id ? nextCoupon : item))
      : [nextCoupon, ...coupons];
    const error = persist(STORAGE_KEYS.coupons, next);
    if (!error) setCoupons(next);
    return error;
  };

  const deleteCoupon = (id: string) => {
    const next = coupons.filter((item) => item.id !== id);
    const error = persist(STORAGE_KEYS.coupons, next);
    if (!error) setCoupons(next);
    return error;
  };

  const updateTopBar = (topBar: TopBarConfig) => {
    const next = normalizeSite({ ...siteConfig, topBar });
    const error = persist(STORAGE_KEYS.site, next);
    if (!error) setSiteConfig(next);
    return error;
  };

  const saveBanner = (banner: HeroBannerItem) => {
    const exists = siteConfig.heroBanners.some((item) => item.id === banner.id);
    const heroBanners = exists
      ? siteConfig.heroBanners.map((item) => (item.id === banner.id ? banner : item))
      : [...siteConfig.heroBanners, banner];
    const next = { ...siteConfig, heroBanners };
    const error = persist(STORAGE_KEYS.site, next);
    if (!error) setSiteConfig(next);
    return error;
  };

  const deleteBanner = (id: string) => {
    const heroBanners = siteConfig.heroBanners.filter((item) => item.id !== id);
    if (heroBanners.length === 0) return 'A home precisa de pelo menos um banner.';
    const next = { ...siteConfig, heroBanners };
    const error = persist(STORAGE_KEYS.site, next);
    if (!error) setSiteConfig(next);
    return error;
  };

  const value = useMemo(
    () => ({
      products,
      coupons,
      siteConfig,
      saveProduct,
      deleteProduct,
      setProductFlag,
      applyCategoryDiscount,
      saveCoupon,
      deleteCoupon,
      updateTopBar,
      saveBanner,
      deleteBanner,
    }),
    [products, coupons, siteConfig]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
