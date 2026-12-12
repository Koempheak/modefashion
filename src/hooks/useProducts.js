import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import productsData from '../data/products.json';
import categoriesData from '../data/categories.json';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from '../utils/storage';

const ProductContext = createContext(null);

const COLOR_SWATCHES = {
  black: '#1C1C1A',
  white: '#FAFAF7',
  ivory: '#EFE9DF',
  cream: '#F3EEE4',
  ecru: '#E4DCCC',
  sand: '#DCCFB9',
  stone: '#B9B3A7',
  grey: '#8A8A86',
  gray: '#8A8A86',
  charcoal: '#3B3B38',
  navy: '#2B3446',
  indigo: '#3D4A63',
  olive: '#6C6B4F',
  sage: '#A3AE99',
  clay: '#A9714F',
  camel: '#B79C7B',
  tan: '#C09B72',
  bronze: '#9C7C54',
  espresso: '#4A3A2E',
  oat: '#DDD3C1',
  sky: '#AFC3CC',
  burgundy: '#6E2B33',
  silver: '#C9C9C4',
  tortoise: '#8B5E34',
  champagne: '#E9D9BE',
  midnight: '#232A3A',
};

const toArray = (value) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value ?? '')
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

function toColorObjects(value) {
  if (Array.isArray(value) && value.length && typeof value[0] === 'object') {
    return value
      .filter((color) => color && (color.name_en || color.name_km))
      .map((color) => ({
        name_en: color.name_en || color.name_km,
        name_km: color.name_km || color.name_en,
        hex: color.hex || COLOR_SWATCHES[String(color.name_en ?? '').toLowerCase()] || '#B9B3A7',
      }));
  }
  return toArray(value).map((name) => ({
    name_en: name,
    name_km: name,
    hex: COLOR_SWATCHES[name.toLowerCase()] || '#B9B3A7',
  }));
}

/** Coerces either JSON data or admin-form values into a complete product record. */
function normalizeProduct(input = {}, fallback = {}) {
  const merged = { ...fallback, ...input };
  const price = Math.max(0, Number(merged.price) || 0);
  const rawSale = merged.sale_price;
  const salePrice =
    rawSale === '' || rawSale === null || rawSale === undefined ? null : Math.max(0, Number(rawSale) || 0);
  const isSale = Boolean(merged.is_sale) && salePrice !== null && salePrice > 0 && salePrice < price;
  const images = toArray(merged.images);
  const sizes = toArray(merged.sizes).map(String);
  const colors = toColorObjects(merged.colors);

  return {
    id: merged.id || `mf-${Date.now()}`,
    name_en: String(merged.name_en ?? '').trim(),
    name_km: String(merged.name_km ?? merged.name_en ?? '').trim(),
    description_en: String(merged.description_en ?? '').trim(),
    description_km: String(merged.description_km ?? merged.description_en ?? '').trim(),
    price,
    sale_price: isSale ? salePrice : null,
    category: merged.category || 'women',
    subcategory: merged.subcategory || '',
    brand: String(merged.brand ?? 'MODE STUDIO').trim() || 'MODE STUDIO',
    images: images.length ? images : ['/images/placeholder.svg'],
    sizes: sizes.length ? sizes : ['One Size'],
    colors: colors.length ? colors : [{ name_en: 'Black', name_km: 'ខ្មៅ', hex: '#1C1C1A' }],
    stock: Math.max(0, Math.floor(Number(merged.stock) || 0)),
    rating: Math.min(5, Math.max(0, Number(merged.rating) || 4.5)),
    reviews: Math.max(0, Math.floor(Number(merged.reviews) || 0)),
    is_new: Boolean(merged.is_new),
    is_best_seller: Boolean(merged.is_best_seller),
    is_sale: isSale,
    created_at: merged.created_at || new Date().toISOString().slice(0, 10),
    material_en: String(merged.material_en ?? '').trim(),
    material_km: String(merged.material_km ?? merged.material_en ?? '').trim(),
  };
}

const slugify = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `category-${Date.now()}`;

const initialProducts = () => {
  const stored = readStorage(STORAGE_KEYS.products, null);
  const list = Array.isArray(stored) && stored.length ? stored : productsData;
  return list.map((product) => normalizeProduct(product));
};

const initialCategories = () => {
  const stored = readStorage(STORAGE_KEYS.categories, null);
  return Array.isArray(stored) && stored.length
    ? stored
    : categoriesData.map((category) => ({ ...category, children: category.children ?? [] }));
};

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.categories, categories);
  }, [categories]);

  const getProduct = useCallback((id) => products.find((product) => product.id === id) ?? null, [products]);

  const addProduct = useCallback((values) => {
    const product = normalizeProduct(values);
    setProducts((prev) => [product, ...prev]);
    return product;
  }, []);

  const updateProduct = useCallback((id, values) => {
    let updated = null;
    setProducts((prev) =>
      prev.map((product) => {
        if (product.id !== id) return product;
        updated = normalizeProduct(values, product);
        return updated;
      }),
    );
    return updated;
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
  }, []);

  const addCategory = useCallback((values) => {
    const category = {
      id: `cat-${Date.now()}`,
      slug: slugify(values.slug || values.name_en),
      name_en: String(values.name_en ?? '').trim(),
      name_km: String(values.name_km ?? values.name_en ?? '').trim(),
      tagline_en: String(values.tagline_en ?? '').trim(),
      tagline_km: String(values.tagline_km ?? values.tagline_en ?? '').trim(),
      image: String(values.image ?? '').trim() || '/images/placeholder.svg',
      featured: Boolean(values.featured ?? true),
      children: [],
    };
    setCategories((prev) => (prev.some((item) => item.slug === category.slug) ? prev : [...prev, category]));
    return category;
  }, []);

  const deleteCategory = useCallback((slug) => {
    setCategories((prev) => prev.filter((category) => category.slug !== slug));
  }, []);

  const resetCatalog = useCallback(() => {
    removeStorage(STORAGE_KEYS.products);
    removeStorage(STORAGE_KEYS.categories);
    setProducts(productsData.map((product) => normalizeProduct(product)));
    setCategories(categoriesData.map((category) => ({ ...category, children: category.children ?? [] })));
  }, []);

  const value = useMemo(
    () => ({
      products,
      categories,
      getProduct,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      deleteCategory,
      resetCatalog,
    }),
    [products, categories, getProduct, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory, resetCatalog],
  );

  return createElement(ProductContext.Provider, { value }, children);
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used inside <ProductProvider>');
  return context;
}

