import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { findBarcode, findProduct } from '../src/data/products.ts';

const MAIN = 'https://world.openfoodfacts.org/';
const main = {
  product: { code: '594', product_name: 'Milk', nutriments: { 'energy-kcal_100g': 60 } },
};
const search = {
  hits: [
    {
      code: '594',
      product_name: 'Milk from the search',
      nutriments: { 'energy-kcal_100g': 60 },
      ingredients_text: 'milk',
      ingredients_n: 1,
      additives: ['en:e407'],
      allergens: ['en:milk'],
      labels: ['en:organic'],
      categories: ['en:milks'],
    },
  ],
};

type Answer = () => Promise<Response>;
const json =
  (body: unknown, status = 200): Answer =>
  async () =>
    new Response(JSON.stringify(body), { status });
const never: Answer = () => new Promise(() => {});
const offline: Answer = async () => {
  throw new TypeError('Failed to fetch');
};

/** Answers in place of the two servers and writes down what they were asked. */
function serve(first: Answer, second: Answer) {
  const asked: string[] = [];
  vi.stubGlobal('fetch', (address: string) => {
    asked.push(address);
    return address.startsWith(MAIN) ? first() : second();
  });
  return asked;
}

/** Lets the time of the waits pass at once. */
async function after<T>(work: Promise<T>, time = 5000): Promise<T> {
  work.catch(() => {});
  await vi.advanceTimersByTimeAsync(time);
  return work;
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('a barcode', () => {
  test('is asked only from the main server when that one answers', async () => {
    const asked = serve(json(main), json(search));
    expect((await after(findProduct('594')))?.name).toBe('Milk');
    expect(asked).toHaveLength(1);
  });

  test('comes from the search when the main server is overloaded', async () => {
    serve(json({}, 504), json(search));
    expect(await after(findProduct('594'))).toMatchObject({
      name: 'Milk from the search',
      additives: ['e407'],
      allergens: ['en:milk'],
      organic: true,
      categories: ['en:milks'],
    });
    expect((await after(findBarcode('594')))?.name).toBe('Milk from the search');
  });

  test('comes from the search when the main server says nothing', async () => {
    const asked = serve(never, json(search));
    const work = findProduct('594');
    await vi.advanceTimersByTimeAsync(2000);
    expect(asked).toHaveLength(1);
    expect((await after(work, 600))?.name).toBe('Milk from the search');
  });

  test('is unknown only when the main server says so', async () => {
    const asked = serve(json({}, 404), json(search));
    expect(await after(findProduct('594'))).toBeUndefined();
    expect(asked).toHaveLength(1);
    serve(json({}, 503), json({ hits: [] }));
    await expect(after(findProduct('594'))).rejects.toThrow();
  });

  test('fails without internet', async () => {
    serve(offline, offline);
    await expect(after(findProduct('594'))).rejects.toThrow();
  });

  test('of 12 digits is also looked for with a zero in front', async () => {
    const asked = serve(json({}, 503), json(search));
    await after(findProduct('049000028911'));
    expect(new URL(asked.at(-1) ?? '').searchParams.get('q')).toBe(
      'code:("049000028911" OR "0049000028911")',
    );
  });
});
