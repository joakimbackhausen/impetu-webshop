import * as cheerio from "cheerio";

const BASE_URL = "https://impetu-webshop.dk";
const IMAGE_CDN = "https://shop86014.sfstatic.io";

// ── Interfaces ──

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

interface RawCategory {
  id: number;
  slug: string;
  name: string;
  parentId: number | null;
}

// ── Cache ──

let cachedProducts: Product[] | null = null;
let cachedCategories: Category[] | null = null;
let cacheTimestamp = 0;
const CACHE_TTL = 10 * 60 * 1000;
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

// ── Helpers ──

async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; ImpectoBot/1.0; +https://www.impetu.dk)",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  return res.text();
}

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; ImpectoBot/1.0; +https://www.impetu.dk)",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

function parsePrice(text: string): number {
  const cleaned = text
    .replace(/[^0-9.,]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  return parseFloat(cleaned) || 0;
}

function resolveImageUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${IMAGE_CDN}${path}`;
}

function makeThumbnail(thumbPath: string): string {
  // Use the existing w293 thumbnails for fast loading on listings
  // These are pre-generated on the CDN and load quickly
  return thumbPath; // already in _thumbs/xxx.w293.h293.fill.jpg format
}

function makeFullSize(thumbPath: string): string {
  // Full-size images for product detail gallery
  return thumbPath
    .replace("/_thumbs/", "/")
    .replace(/\.w\d+\.h\d+\.\w+\.jpg/, ".jpg");
}

// ── Category parsing ──

function parseCategoriesFromHTML(html: string): RawCategory[] {
  const $ = cheerio.load(html);
  const categories: RawCategory[] = [];
  const seen = new Set<number>();

  // The sidebar has a nested <ul> with category links
  // Structure: aside ul > li > a[href="/shop/{id}-{slug}/"]
  //                         > ul > li > a (subcategories)
  $('aside a[href*="/shop/"], .aside-categories a[href*="/shop/"]').each(
    (_, el) => {
      const $a = $(el);
      const href = $a.attr("href") || "";
      const match = href.match(/\/shop\/(\d+)-([^/]+)/);
      if (!match) return;

      const id = parseInt(match[1], 10);
      if (seen.has(id)) return;
      seen.add(id);

      const name = $a.text().trim();

      // Determine parent: walk up to parent <li>, then its parent <ul>, then its parent <li>
      const li = $a.closest("li");
      const parentLi = li.parent().closest("li");
      let parentId: number | null = null;
      if (parentLi.length) {
        const parentLink = parentLi
          .children('a[href*="/shop/"]')
          .first();
        const parentMatch = (parentLink.attr("href") || "").match(
          /\/shop\/(\d+)-/,
        );
        if (parentMatch) {
          parentId = parseInt(parentMatch[1], 10);
        }
      }

      categories.push({ id, slug: match[2], name, parentId });
    },
  );

  return categories;
}

// ── Product API types ──

interface ShopProduct {
  Id: number;
  Title: string;
  ItemNumber: string;
  CategoryId: number;
  CategoryTitle: string;
  Handle: string;
  Soldout: boolean;
  Images: string[];
  Prices: {
    Amount: number;
    PriceMin: number;
    PriceMax: number;
    PriceMinWithoutVat: number;
  }[];
  Type: string;
  VariantDisplayMode: string;
  VariantTypes?: { Id: number; Title: string; ProductId: number }[];
  Description?: string | null;
  DescriptionList?: string | null;
}

interface ProductListResponse {
  amount: number;
  productIds: number[];
  products: ShopProduct[];
}

// ── Scraping logic ──

async function fetchProductsForCategory(
  categoryId: number,
): Promise<ShopProduct[]> {
  try {
    // limit=0 means "show all"
    const url = `${BASE_URL}/json/products?currencyIso=DKK&field=categoryId&filter=%7B%7D&id=${categoryId}&limit=0&orderBy=Sorting,-Sold&page=1`;
    const data = await fetchJSON<ProductListResponse>(url);
    return data.products || [];
  } catch (err) {
    console.error(
      `[scraper] Failed to fetch products for category ${categoryId}:`,
      err,
    );
    return [];
  }
}

function shopProductToProduct(
  p: ShopProduct,
  categoryName: string,
  categorySlug: string,
): Product {
  const price =
    p.Prices?.[0]?.PriceMinWithoutVat ?? p.Prices?.[0]?.PriceMin ?? 0;

  // Thumbnail for listings (fast CDN), full-size for detail gallery
  const thumbnails = (p.Images || []).map((img) =>
    resolveImageUrl(makeThumbnail(img)),
  );
  const fullImages = (p.Images || []).map((img) =>
    resolveImageUrl(makeFullSize(img)),
  );
  const mainImage = thumbnails[0] || "";

  const variants: { label: string; options: string[] }[] | undefined =
    p.VariantTypes && p.VariantTypes.length > 0
      ? p.VariantTypes.map((vt) => ({
          label: vt.Title.trim(),
          options: [], // Options require per-variant API calls; label is sufficient
        }))
      : undefined;

  return {
    id: String(p.Id),
    title: p.Title || "",
    sku: p.ItemNumber || "",
    price,
    currency: "DKK",
    image: mainImage,
    images: fullImages,
    category: categoryName,
    categorySlug,
    description: p.Description || "",
    variants,
    url: p.Handle ? `${BASE_URL}${p.Handle}` : "",
  };
}

// ── Refresh cache ──

async function refreshCache(): Promise<void> {
  if (isRefreshing) return refreshPromise ?? undefined;
  isRefreshing = true;

  refreshPromise = (async () => {

  try {
    console.log("[scraper] Fetching categories from impetu-webshop.dk...");
    const homepageHtml = await fetchPage(BASE_URL);
    const rawCategories = parseCategoriesFromHTML(homepageHtml);
    console.log(`[scraper] Found ${rawCategories.length} categories in nav`);

    // Fetch products from ALL categories (parents can have products too)
    // Then deduplicate by product ID
    const allProducts: Product[] = [];
    const seenProductIds = new Set<string>();
    const categoryProductCounts = new Map<number, number>();
    const BATCH_SIZE = 5;

    console.log(
      `[scraper] ${rawCategories.length} categories to scrape`,
    );

    for (let i = 0; i < rawCategories.length; i += BATCH_SIZE) {
      const batch = rawCategories.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(async (cat) => {
          const products = await fetchProductsForCategory(cat.id);
          return { cat, products };
        }),
      );

      for (const { cat, products } of results) {
        let newCount = 0;
        for (const p of products) {
          const product = shopProductToProduct(p, cat.name, cat.slug);
          if (!seenProductIds.has(product.id)) {
            seenProductIds.add(product.id);
            allProducts.push(product);
            newCount++;
          }
        }
        categoryProductCounts.set(cat.id, products.length);
      }
    }

    // Build category list with product counts and images
    const catParentIds = new Set(
      rawCategories.filter((c) => c.parentId !== null).map((c) => c.parentId!),
    );
    const categories: Category[] = rawCategories.map((cat) => {
      // Count: for parent categories, sum children; for leaf, use direct count
      let count = categoryProductCounts.get(cat.id) || 0;
      if (catParentIds.has(cat.id)) {
        count = rawCategories
          .filter((c) => c.parentId === cat.id)
          .reduce((sum, c) => sum + (categoryProductCounts.get(c.id) || 0), 0);
      }

      // Get first product image for this category as the category image
      const firstProduct = allProducts.find(
        (p) => p.categorySlug === cat.slug,
      );
      const image = firstProduct?.image || "";

      return {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        image,
        count,
        url: `${BASE_URL}/shop/${cat.id}-${cat.slug}/`,
        parentId: cat.parentId,
      };
    });

    cachedProducts = allProducts;
    cachedCategories = categories;
    cacheTimestamp = Date.now();
    console.log(
      `[scraper] Cache ready: ${allProducts.length} unique products across ${rawCategories.length} categories`,
    );
  } catch (err) {
    console.error("[scraper] Refresh failed:", err);
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
  })();

  return refreshPromise;
}

// Start initial cache refresh
refreshCache();

// Refresh cache periodically
setInterval(() => {
  const age = Date.now() - cacheTimestamp;
  if (age > CACHE_TTL - 2 * 60 * 1000) refreshCache();
}, 2 * 60 * 1000);

// ── Exports ──

export async function fetchAllProducts(): Promise<Product[]> {
  if (cachedProducts) {
    if (Date.now() - cacheTimestamp > CACHE_TTL) refreshCache();
    return cachedProducts;
  }
  await refreshCache();
  return cachedProducts || [];
}

export async function fetchProductById(
  id: string,
): Promise<Product | undefined> {
  const products = await fetchAllProducts();
  return products.find((p) => p.id === id);
}

export async function fetchCategories(): Promise<Category[]> {
  if (cachedCategories) {
    if (Date.now() - cacheTimestamp > CACHE_TTL) refreshCache();
    return cachedCategories;
  }
  await refreshCache();
  return cachedCategories || [];
}

// Re-export old names for backward compatibility with routes.ts
export async function fetchAllMachines(): Promise<Product[]> {
  return fetchAllProducts();
}

export async function fetchMachineById(
  id: number,
): Promise<Product | undefined> {
  return fetchProductById(String(id));
}
