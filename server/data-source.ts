/**
 * Data source abstraction — uses Strapi when configured, falls back to scraper.
 * Set STRAPI_URL and STRAPI_TOKEN environment variables to use Strapi.
 */

import type { Product, Category } from "./scraper";

const USE_STRAPI = !!(process.env.STRAPI_URL || process.env.STRAPI_TOKEN);

let dataModule: typeof import("./scraper") | typeof import("./strapi") | null = null;

async function getModule() {
  if (dataModule) return dataModule;

  if (USE_STRAPI) {
    console.log("[data] Using Strapi CMS as data source");
    dataModule = await import("./strapi");
  } else {
    console.log("[data] Using scraper as data source");
    dataModule = await import("./scraper");
  }
  return dataModule;
}

export async function fetchAllProducts(): Promise<Product[]> {
  const mod = await getModule();
  return mod.fetchAllProducts();
}

export async function fetchProductById(id: string): Promise<Product | undefined> {
  const mod = await getModule();
  return mod.fetchProductById(id);
}

export async function fetchCategories(): Promise<Category[]> {
  const mod = await getModule();
  return mod.fetchCategories();
}

export type { Product, Category };
