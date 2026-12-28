import { say } from '../core/language.ts';
import { type Facts, type Kind, pointsOf, type Score, scoreOf } from '../core/score.ts';
import type { Food, Product } from '../core/types.ts';
import { additiveIds, riskOf } from './additives.ts';

/** Packaged products from Open Food Facts, a free database written by volunteers. */

const FIELDS =
  'code,product_name,product_name_en,product_name_ro,brands,nutriments,serving_quantity,quantity';
const ALL_FIELDS = `${FIELDS},ingredients_text,ingredients_text_en,ingredients_text_ro,additives_tags,allergens_tags,labels_tags,categories_tags,nova_group,nutriscore_score,nutriscore_data,image_front_small_url,ingredients_n,unknown_ingredients_n`;

/** How Open Food Facts writes a product. */
interface Listed {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  product_name_ro?: string;
  brands?: string | string[];
  serving_quantity?: number | string;
  quantity?: string;
  nutriments?: Record<string, number | string | undefined>;
  ingredients_text?: string;
  ingredients_text_en?: string;
  ingredients_text_ro?: string;
  additives_tags?: string[];
  allergens_tags?: string[];
  labels_tags?: string[];
  categories_tags?: string[];
  nova_group?: number | string;
  nutriscore_score?: number | string;
  nutriscore_data?: Record<string, unknown>;
  image_front_small_url?: string;
  ingredients_n?: number;
  /** How many of them are words the database does not understand. */
  unknown_ingredients_n?: number;
}

const read = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
};

/** Products without a name or without energy are of no use here. */
export function toFood(product: Listed): Food | undefined {
  const values = product.nutriments ?? {};
  const kj = read(values['energy-kj_100g']) ?? read(values.energy_100g);
  const kcal = read(values['energy-kcal_100g']) ?? (kj === undefined ? undefined : kj / 4.184);
  const name = nameOf(product);
  if (!product.code || !name || kcal === undefined || kcal > 950) return undefined;
  const brand = brandOf(product);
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

const nameOf = (product: Listed) =>
  (
    say(product.product_name_en ?? '', product.product_name_ro ?? '') ||
    product.product_name ||
    ''
  ).trim();

const brandOf = (product: Listed) => {
  const brands = Array.isArray(product.brands) ? product.brands : product.brands?.split(',');
  return brands?.[0]?.replace(/^\w\w:/, '').trim();
};

function factsOf(product: Listed): Facts {
  const values = product.nutriments ?? {};
  const kj = read(values['energy-kj_100g']) ?? read(values.energy_100g);
  const facts: Facts = {
    kcal: read(values['energy-kcal_100g']) ?? (kj === undefined ? undefined : kj / 4.184),
    fat: read(values.fat_100g),
    saturated: read(values['saturated-fat_100g']),
    carbs: read(values.carbohydrates_100g),
    sugars: read(values.sugars_100g),
    fiber: read(values.fiber_100g),
    protein: read(values.proteins_100g),
    salt: read(values.salt_100g),
  };
  return Object.fromEntries(Object.entries(facts).filter(([, value]) => value !== undefined));
}

function kindOf({ nutriscore_data: data = {}, categories_tags: categories = [] }: Listed): Kind {
  if (Number(data.is_water) === 1 || categories.includes('en:waters')) return 'water';
  if (Number(data.is_beverage) === 1) return 'drink';
  if (Number(data.is_fat_oil_nuts_seeds) === 1) return 'fat';
  return categories.includes('en:beverages') ? 'drink' : 'food';
}

/** Volunteers mark the allergens of the list with lines: "_milk_". */
const ingredientsOf = (product: Listed) =>
  (
    say(product.ingredients_text_en ?? '', product.ingredients_text_ro ?? '') ||
    product.ingredients_text ||
    ''
  )
    .replace(/_/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** The part of the ingredients that the database could not read, where additives can hide. */
const unreadOf = ({ ingredients_n: all, unknown_ingredients_n: unknown = 0 }: Listed) =>
  all ? unknown / all : 1;

/** Everything the page of a product shows. Nothing when not even its name is known. */
export function toProduct(listed: Listed, at = Date.now()): Product | undefined {
  const name = nameOf(listed);
  if (!listed.code || !name) return undefined;
  const facts = factsOf(listed);
  const kind = kindOf(listed);
  const brand = brandOf(listed);
  const counted = listed.nutriscore_score;
  // The points can be below zero, so they are not read like an amount.
  const points =
    counted !== undefined && counted !== null && counted !== ''
      ? Number(counted)
      : kind === 'food'
        ? pointsOf(facts)
        : undefined;
  const ingredients = ingredientsOf(listed);
  const additives = additiveIds(listed.additives_tags ?? []);
  const unread = unreadOf(listed);
  const nova = read(listed.nova_group);
  // A quantity without its unit says nothing.
  const quantity = /\d.*[a-z]/i.test(listed.quantity ?? '') ? listed.quantity?.trim() : undefined;
  const picture = listed.image_front_small_url;
  const food = toFood(listed);
  return {
    id: listed.code,
    at,
    name,
    ...(brand && { brand }),
    ...(quantity && { quantity }),
    ...(picture?.startsWith('https://images.openfoodfacts.org/') && { picture }),
    kind,
    facts,
    ...(points !== undefined && Number.isFinite(points) && { points }),
    // "None" is said only when most of the list was understood.
    ...((additives.length > 0 || (ingredients && unread <= 0.5)) && { additives }),
    ...(additives.length > 0 && unread > 0.2 && { partly: true }),
    ...(ingredients && { ingredients }),
    allergens: listed.allergens_tags ?? [],
    organic: (listed.labels_tags ?? []).some((tag) => /^en:(eu-)?organic$/.test(tag)),
    ...(nova && { nova }),
    categories: (listed.categories_tags ?? []).filter((tag) => tag.startsWith('en:')),
    // A drink is measured in ml also when nobody wrote how much is in the bottle.
    ...(food && {
      food: { ...food, unit: kind === 'drink' || kind === 'water' ? 'ml' : food.unit },
    }),
  };
}

/** Counted each time it is shown, so a better way of counting also reaches products scanned before. */
export const scoreOfProduct = (product: Product): Score | undefined =>
  scoreOf({ ...product, risks: product.additives?.map(riskOf) });

async function ask(address: string, signal?: AbortSignal): Promise<Response> {
  const late = AbortSignal.timeout(12_000);
  const options = { signal: signal ? AbortSignal.any([signal, late]) : late };
  const response = await fetch(address, options);
  if (response.status < 500) return response;
  // The site of the volunteers is busy now and then, and most often answers a moment later.
  await new Promise((resolve) => setTimeout(resolve, 900));
  return fetch(address, options);
}

/** The search writes some of the same things under other names. */
interface Hit extends Listed {
  additives?: string[];
  allergens?: string[];
  categories?: string[];
  labels?: string[];
}

async function searchListed(
  parameters: Record<string, string>,
  signal?: AbortSignal,
): Promise<Listed[]> {
  const query = new URLSearchParams({
    ...parameters,
    fields: `${ALL_FIELDS},additives,allergens,categories,labels`,
  });
  const response = await ask(`https://search.openfoodfacts.org/search?${query}`, signal);
  if (!response.ok) throw new Error(String(response.status));
  const { hits = [] } = (await response.json()) as { hits?: Hit[] };
  return hits.map((hit) => ({
    ...hit,
    additives_tags: hit.additives,
    allergens_tags: hit.allergens,
    categories_tags: hit.categories,
    labels_tags: hit.labels,
  }));
}

async function readProduct(code: string, fields: string): Promise<Listed | undefined> {
  const response = await ask(
    `https://world.openfoodfacts.org/api/v2/product/${code}?fields=${fields}`,
  );
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(String(response.status));
  const { product } = (await response.json()) as { product?: Listed };
  return product && { ...product, code: product.code || code };
}

/** The search runs on another server, which also knows the products, with a small delay. */
async function readFromSearch(code: string): Promise<Listed> {
  // American codes have 12 digits on the pack and 13 in the database.
  const codes = code.length === 12 ? `("${code}" OR "0${code}")` : `"${code}"`;
  const [first] = await searchListed({ q: `code:${codes}`, page_size: '1' });
  // A new product may not be there yet, so only the main server can say that it does not exist.
  if (!first) throw new Error('not in the search');
  return first;
}

/** How long the main server is waited for before the other one is asked too. */
const PATIENCE = 2500;

async function findListed(code: string, fields: string): Promise<Listed | undefined> {
  const clean = code.replace(/\D/g, '');
  if (!clean) return undefined;
  const main = readProduct(clean, fields);
  const inTime = await Promise.race([
    main.then(
      (listed) => ({ listed }),
      () => undefined,
    ),
    new Promise<undefined>((resolve) => setTimeout(resolve, PATIENCE)),
  ]);
  if (inTime) return inTime.listed;
  return Promise.any([main, readFromSearch(clean)]);
}

/** Nothing when the product is not known. Throws when there is no answer at all. */
export async function findBarcode(code: string): Promise<Food | undefined> {
  const listed = await findListed(code, FIELDS);
  return listed && toFood(listed);
}

/** The same with everything that is known about it. */
export async function findProduct(code: string): Promise<Product | undefined> {
  const listed = await findListed(code, ALL_FIELDS);
  return listed && toProduct(listed);
}

export async function findProducts(query: string, signal?: AbortSignal): Promise<Food[]> {
  const parameters = new URLSearchParams({ q: query, page_size: '30', fields: FIELDS });
  const response = await ask(`https://search.openfoodfacts.org/search?${parameters}`, signal);
  if (!response.ok) throw new Error(String(response.status));
  const { hits = [] } = (await response.json()) as { hits?: Listed[] };
  return hits.map(toFood).filter((food) => food !== undefined);
}

/** Too wide to say that two products are alike. */
const WIDE = new Set(
  'plant-based-foods-and-beverages plant-based-foods beverages beverages-and-beverages-preparations snacks sweet-snacks salty-snacks breakfasts desserts spreads dairies fermented-foods fermented-milk-products cereals-and-potatoes cereals-and-their-products meats-and-their-products groceries frozen-foods canned-foods fruits-and-vegetables-based-foods non-alcoholic-beverages'
    .split(' ')
    .map((name) => `en:${name}`),
);

/** The shops of these two countries sell mostly the same products. */
const NEAR = /^Europe\/(Chisinau|Tiraspol|Bucharest)$/;
const nearHere = () =>
  NEAR.test(Intl.DateTimeFormat().resolvedOptions().timeZone)
    ? ' AND countries:("en:moldova" OR "en:romania")'
    : '';

/** The narrowest category first, as long as it says something. */
export const alikeIn = (categories: readonly string[]) =>
  categories
    .filter((tag) => !WIDE.has(tag) && /^en:[\w-]+$/.test(tag))
    .slice(-3)
    .reverse();

const listedIn = (category: string, signal?: AbortSignal) =>
  searchListed(
    {
      q: `categories:"${category}" AND nutriscore_grade:(a OR b OR c)${nearHere()}`,
      sort_by: '-unique_scans_n',
      page_size: '40',
    },
    signal,
  );

/** Clearly better means at least this many points more, and never a poor score. */
const CLEARLY = 10;
const GOOD = 50;

/**
 * Those of the found products with a clearly better score. One with half of its ingredients
 * missing would look better than it is, so only well described products are offered.
 */
export function betterOf(product: Product, listed: readonly Listed[]): Product[] {
  const least = Math.max(GOOD, (scoreOfProduct(product)?.value ?? 100) + CLEARLY);
  const seen = new Set([product.id]);
  return listed
    .filter((one) => one.ingredients_text && unreadOf(one) <= 0.2)
    .map((one) => toProduct(one))
    .filter((one) => one !== undefined)
    .filter((one) => one.kind === product.kind && !seen.has(one.id) && seen.add(one.id))
    .map((one) => ({ one, value: scoreOfProduct(one)?.value ?? 0 }))
    .filter(({ value }) => value >= least)
    .sort((a, b) => b.value - a.value)
    .slice(0, 4)
    .map(({ one }) => one);
}

/** Products of the same kind with a better score, those most often scanned nearby. */
export async function findBetter(product: Product, signal?: AbortSignal): Promise<Product[]> {
  const listed: Listed[] = [];
  for (const category of alikeIn(product.categories)) {
    listed.push(...(await listedIn(category, signal)));
    if (betterOf(product, listed).length >= 3) break;
  }
  return betterOf(product, listed);
}
