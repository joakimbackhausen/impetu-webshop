/**
 * Strapi CMS client — replaces the scraper for product/category data.
 * Fetches from Strapi's REST API and transforms to the same shape
 * the frontend expects.
 */

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337';
const STRAPI_TOKEN = process.env.STRAPI_TOKEN || '';

export interface Product {
  id: string;
  title: string;
  sku: string;
  price: number;
  currency: string;
  image: string;
  images: string[];
  category: string;
  categorySlug: string;
  description: string;
  variants?: { label: string; options: string[] }[];
  url: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  image: string;
  count: number;
  url: string;
  parentId: number | null;
}

// ── Helpers ──

const headers: Record<string, string> = {
  'Content-Type': 'application/json',
};

function getHeaders() {
  const h = { ...headers };
  if (STRAPI_TOKEN) {
    h['Authorization'] = `Bearer ${STRAPI_TOKEN}`;
  }
  return h;
}

async function strapiGet<T>(path: string): Promise<T> {
  const url = `${STRAPI_URL}${path}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) throw new Error(`Strapi ${url}: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

// ── Cache ──

let cachedProducts: Product[] | null = null;
let cachedCategories: Category[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 min

function isCacheValid(): boolean {
  return cachedProducts !== null && Date.now() - cacheTimestamp < CACHE_TTL;
}

// ── Strapi response types ──

interface StrapiProduct {
  id: number;
  documentId: string;
  title: string;
  sku: string;
  price: number;
  currency: string;
  image: string;
  images: string[];
  externalId: string;
  url: string;
  description: string;
  variants: { label: string; options: string[] }[] | null;
  category?: {
    id: number;
    documentId: string;
    name: string;
    slug: string;
  } | null;
}

interface StrapiCategory {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  image: string;
  externalId: number;
  url: string;
  parent?: { id: number; documentId: string; slug: string } | null;
  children?: { id: number; slug: string }[];
  products?: { id: number }[];
}

interface StrapiListResponse<T> {
  data: T[];
  meta: { pagination: { page: number; pageSize: number; pageCount: number; total: number } };
}

// ── Fetch all pages ──

async function fetchAllPages<T>(basePath: string): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  const pageSize = 100;

  while (true) {
    const sep = basePath.includes('?') ? '&' : '?';
    const res = await strapiGet<StrapiListResponse<T>>(
      `${basePath}${sep}pagination[page]=${page}&pagination[pageSize]=${pageSize}`
    );
    all.push(...res.data);
    if (page >= res.meta.pagination.pageCount) break;
    page++;
  }
  return all;
}

// ── Refresh cache ──

async function refreshCache(): Promise<void> {
  try {
    console.log('[strapi] Refreshing product/category cache...');

    // Fetch categories with parent relation
    const strapiCategories = await fetchAllPages<StrapiCategory>(
      '/api/categories?populate=parent,children,products'
    );

    // Fetch products with category relation
    const strapiProducts = await fetchAllPages<StrapiProduct>(
      '/api/products?populate=category'
    );

    // Transform categories
    const categoryMap = new Map<string, StrapiCategory>(); // documentId -> cat
    for (const c of strapiCategories) {
      categoryMap.set(c.documentId, c);
    }

    cachedCategories = strapiCategories.map((c) => {
      const productCount = c.products?.length || 0;
      // For parents: sum children's product counts
      let count = productCount;
      if (c.children && c.children.length > 0 && productCount === 0) {
        count = c.children.reduce((sum, child) => {
          const childCat = strapiCategories.find(sc => sc.slug === child.slug);
          return sum + (childCat?.products?.length || 0);
        }, 0);
      }

      return {
        id: c.externalId || c.id,
        slug: c.slug,
        name: c.name,
        image: c.image || '',
        count,
        url: c.url || '',
        parentId: c.parent ? (categoryMap.get(c.parent.documentId)?.externalId || c.parent.id) : null,
      };
    });

    // Transform products
    cachedProducts = strapiProducts.map((p) => {
      const cat = p.category;
      return {
        id: p.externalId || String(p.id),
        title: p.title,
        sku: p.sku || '',
        price: p.price,
        currency: p.currency || 'DKK',
        image: p.image || '',
        images: p.images || [],
        category: cat?.name || '',
        categorySlug: cat?.slug || '',
        description: p.description || '',
        variants: p.variants || undefined,
        url: p.url || '',
      };
    });

    cacheTimestamp = Date.now();
    console.log(`[strapi] Cache ready: ${cachedProducts.length} products, ${cachedCategories.length} categories`);
  } catch (err) {
    console.error('[strapi] Cache refresh failed:', err);
  }
}

// Initial load
refreshCache();

// ── Exports (same interface as scraper.ts) ──

export async function fetchAllProducts(): Promise<Product[]> {
  if (!isCacheValid()) await refreshCache();
  return cachedProducts || [];
}

export async function fetchProductById(id: string): Promise<Product | undefined> {
  const products = await fetchAllProducts();
  return products.find((p) => p.id === id);
}

export async function fetchCategories(): Promise<Category[]> {
  if (!isCacheValid()) await refreshCache();
  return cachedCategories || [];
}

// Backward compat
export async function fetchAllMachines(): Promise<Product[]> {
  return fetchAllProducts();
}

export async function fetchMachineById(id: number): Promise<Product | undefined> {
  return fetchProductById(String(id));
}
