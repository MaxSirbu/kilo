import { say } from '../core/language.ts';
import type { Food } from '../core/types.ts';

/** Packaged products from Open Food Facts, a free database written by volunteers. */

const FIELDS =
  'code,product_name,product_name_en,product_name_ro,brands,nutriments,serving_quantity,quantity';

interface Product {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  product_name_ro?: string;
  brands?: string | string[];
  serving_quantity?: number | string;
  quantity?: string;
  nutriments?: Record<string, number | string | undefined>;
}

const read = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
};

/** Products without a name or without energy are of no use here. */
export function toFood(product: Product): Food | undefined {
  const values = product.nutriments ?? {};
  const kj = read(values['energy-kj_100g']) ?? read(values.energy_100g);
  const kcal = read(values['energy-kcal_100g']) ?? (kj === undefined ? undefined : kj / 4.184);
  const translated = say(product.product_name_en ?? '', product.product_name_ro ?? '');
  const name = (translated || product.product_name || '').trim();
  if (!product.code || !name || kcal === undefined || kcal > 950) return undefined;
  const brands = Array.isArray(product.brands) ? product.brands : product.brands?.split(',');
  const brand = brands?.[0]?.replace(/^\w\w:/, '').trim();
  const serving = read(product.serving_quantity);
  const unit = /\d\s*(ml|cl|l)\b/i.test(product.quantity ?? '') ? 'ml' : 'g';
  const tenth = (value: unknown) => Math.round((read(value) ?? 0) * 10) / 10;
  const fiber = read(values.fiber_100g);
  return {
    id: `off:${product.code}`,
    name,
    ...(brand && { brand }),
    barcode: product.code,
    unit,
    per100: {
      kcal: Math.round(kcal),
      protein: tenth(values.proteins_100g),
      carbs: tenth(values.carbohydrates_100g),
      fat: tenth(values.fat_100g),
      ...(fiber !== undefined && { fiber: tenth(fiber) }),
    },
    portions: serving && serving < 2000 ? [{ name: say('serving', 'porție'), grams: serving }] : [],
    source: 'off',
  };
}

async function ask(address: string, signal?: AbortSignal): Promise<Response> {
  const late = AbortSignal.timeout(12_000);
  return fetch(address, { signal: signal ? AbortSignal.any([signal, late]) : late });
}

/** Nothing when the product is not known. Throws when there is no answer at all. */
export async function findBarcode(code: string): Promise<Food | undefined> {
  const clean = code.replace(/\D/g, '');
  if (!clean) return undefined;
  const response = await ask(
    `https://world.openfoodfacts.org/api/v2/product/${clean}?fields=${FIELDS}`,
  );
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(String(response.status));
  const { product } = (await response.json()) as { product?: Product };
  return product && toFood({ ...product, code: product.code || clean });
}

export async function findProducts(query: string, signal?: AbortSignal): Promise<Food[]> {
  const parameters = new URLSearchParams({ q: query, page_size: '30', fields: FIELDS });
  const response = await ask(`https://search.openfoodfacts.org/search?${parameters}`, signal);
  if (!response.ok) throw new Error(String(response.status));
  const { hits = [] } = (await response.json()) as { hits?: Product[] };
  return hits.map(toFood).filter((food) => food !== undefined);
}
