import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import { beforeAll, describe, expect, test } from 'vitest';
import { setLanguage } from '../src/core/language.ts';
import { levelOf, pointsOf, scoreOf } from '../src/core/score.ts';
import { ADDITIVE_NAMES } from '../src/data/additive-names.ts';
import { additiveIds, additiveOf, additivesOf, riskOf } from '../src/data/additives.ts';
import { makeBackup, readBackup, restoreBackup } from '../src/data/backup.ts';
import { alikeIn, betterOf, scoreOfProduct, toProduct } from '../src/data/products.ts';
import { diary, load, scans } from '../src/data/store.ts';

const cola = {
  code: '5449000000996',
  product_name: 'Coca-Cola',
  product_name_en: '',
  brands: 'Coca-Cola, Other',
  quantity: '330 ml',
  nutriments: {
    'energy-kcal_100g': 44,
    sugars_100g: 10.9,
    salt_100g: 0,
    fat_100g: 0,
    'saturated-fat_100g': 0,
    carbohydrates_100g: 10.9,
    proteins_100g: 0,
  },
  nutriscore_score: 12,
  nutriscore_data: { is_beverage: 1 },
  additives_tags: ['en:e150d', 'en:e338'],
  ingredients_text: 'Water, _sugar_,  color (E150d), phosphoric acid',
  categories_tags: ['en:beverages', 'en:sodas', 'en:colas', 'pt:bebidas cafeína'],
  image_front_small_url: 'https://images.openfoodfacts.org/images/a.jpg',
};

beforeAll(async () => {
  // The database as version 1.2.0 left it on the phone.
  const old = await openDB('kilo', 1, {
    upgrade(db) {
      for (const name of ['workouts', 'templates', 'exercises', 'exerciseSettings', 'diary']) {
        db.createObjectStore(name, { keyPath: 'id' });
      }
      for (const name of ['foods', 'recipes', 'measurements']) {
        db.createObjectStore(name, { keyPath: 'id' });
      }
      db.createObjectStore('single');
    },
  });
  await old.put('diary', {
    id: 'old',
    day: '2026-12-20',
    slot: 'lunch',
    name: 'Soup',
    at: 1,
    kcal: 200,
    protein: 1,
    carbs: 2,
    fat: 3,
  });
  old.close();
  await load();
});

describe('the score', () => {
  test('counts the points like the official table', () => {
    // Prince biscuits: Open Food Facts counts 20 as well.
    const facts = { kcal: 469, sugars: 32, saturated: 5.6, salt: 0.49, protein: 6.3, fiber: 4 };
    expect(pointsOf(facts)).toBe(20);
    expect(pointsOf({ ...facts, salt: undefined })).toBeUndefined();
    // Protein counts only where there is not too much of the rest.
    expect(pointsOf({ kcal: 60, sugars: 4, saturated: 0.1, salt: 0.1, protein: 10 })).toBe(-3);
  });

  test('has 60 points for nutrition, 30 for additives and 10 for organic', () => {
    const best = scoreOf({ points: -12, kind: 'food', risks: [], organic: true });
    expect(best).toMatchObject({ value: 100, grade: 'excellent' });
    const worst = scoreOf({ points: 35, kind: 'food', risks: ['high'], organic: false });
    expect(worst).toMatchObject({ value: 0, grade: 'bad' });
  });

  test('never goes up when the points of Nutri-Score go up', () => {
    for (const kind of ['food', 'drink', 'fat'] as const) {
      const values = Array.from({ length: 60 }, (_, at) => {
        return scoreOf({ points: at - 18, kind, risks: [], organic: false })?.value ?? -1;
      });
      expect(values).toEqual([...values].sort((a, b) => b - a));
      expect(values[0]).toBe(90);
      expect(values.at(-1)).toBe(30);
    }
  });

  test('stays below 50 with an additive of high risk', () => {
    const score = scoreOf({ points: -12, kind: 'food', risks: ['none', 'high'], organic: true });
    expect(score).toMatchObject({ value: 49, grade: 'poor', capped: true });
  });

  test('says when the additives are not known, and nothing without nutrition', () => {
    const score = scoreOf({ points: 0, kind: 'food', organic: false });
    expect(score).toMatchObject({ value: 65 });
    expect(score?.additives).toBeUndefined();
    expect(scoreOf({ kind: 'food', risks: [], organic: true })).toBeUndefined();
    expect(scoreOf({ kind: 'water', risks: [], organic: false })?.value).toBe(90);
  });

  test('drinks have stricter limits', () => {
    expect(levelOf('sugars', { sugars: 12 }, false)).toBe('medium');
    expect(levelOf('sugars', { sugars: 12 }, true)).toBe('high');
    expect(levelOf('salt', { salt: 0.3 }, false)).toBe('low');
    expect(levelOf('protein', { protein: 10, kcal: 60 }, false)).toBe('high');
    expect(levelOf('protein', { protein: 10 }, false)).toBeUndefined();
    expect(levelOf('fiber', {}, false)).toBeUndefined();
  });
});

describe('additives', () => {
  test('kinds of the same additive are counted once', () => {
    const tags = ['en:e322', 'en:e322i', 'en:e450iii', 'en:e160ai', 'en:e150d', 'en:vitamins'];
    expect(additiveIds(tags)).toEqual(['e322', 'e450', 'e160a', 'e150d']);
  });

  test('the risky ones come first and say why', () => {
    const list = additivesOf(['e330', 'e102', 'e250']);
    expect(list.map((one) => one.id)).toEqual(['e250', 'e102', 'e330']);
    expect(list[0]?.why).toContain('nitrosamines');
    expect(list[2]?.why).toBeUndefined();
  });

  test('speak both languages', () => {
    expect(additiveOf('e250')).toMatchObject({ name: 'Sodium nitrite', job: 'Preservative' });
    setLanguage('ro');
    expect(additiveOf('e250')).toMatchObject({ name: 'Nitrit de sodiu', job: 'Conservant' });
    expect(additiveOf('e9999').name).toBe('');
    setLanguage('en');
  });

  test('every one with a reason is in the list of names', () => {
    const ids = ADDITIVE_NAMES.trim()
      .split('\n')
      .map((line) => line.split('|')[0] ?? '');
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => riskOf(id) === 'high')).toHaveLength(21);
    expect(ids.filter((id) => riskOf(id) === 'some')).toHaveLength(34);
  });
});

describe('a scanned product', () => {
  test('is read with everything its page shows', () => {
    const product = toProduct(cola, 5);
    expect(product).toMatchObject({
      id: '5449000000996',
      at: 5,
      name: 'Coca-Cola',
      brand: 'Coca-Cola',
      kind: 'drink',
      points: 12,
      additives: ['e150d', 'e338'],
      ingredients: 'Water, sugar, color (E150d), phosphoric acid',
      categories: ['en:beverages', 'en:sodas', 'en:colas'],
      food: { unit: 'ml', per100: { kcal: 44 } },
    });
    expect(product && scoreOfProduct(product)).toMatchObject({ value: 6, grade: 'bad' });
    expect(toProduct({ ...cola, quantity: undefined })?.food?.unit).toBe('ml');
  });

  test('is shown even when little is known', () => {
    const product = toProduct({ code: '1', product_name: 'Bread' });
    expect(product).toMatchObject({ name: 'Bread', facts: {}, allergens: [], organic: false });
    expect(product).not.toHaveProperty('additives');
    expect(product).not.toHaveProperty('food');
    expect(product && scoreOfProduct(product)).toBeUndefined();
    expect(toProduct({ code: '1' })).toBeUndefined();
  });

  test('takes pictures only from Open Food Facts', () => {
    const product = toProduct({ ...cola, image_front_small_url: 'https://example.com/a.jpg' });
    expect(product).not.toHaveProperty('picture');
  });

  test('points below zero are kept, and missing ones are counted', () => {
    expect(toProduct({ ...cola, nutriscore_score: -3 })?.points).toBe(-3);
    // A drink has another table, so nothing is made up for it.
    expect(toProduct({ ...cola, nutriscore_score: undefined })).not.toHaveProperty('points');
    const solid = {
      ...cola,
      nutriscore_score: undefined,
      nutriscore_data: {},
      categories_tags: [],
    };
    expect(toProduct(solid)?.points).toBe(3);
  });

  test('does not promise there are no additives when the list was not understood', () => {
    const listed = { ...cola, additives_tags: [], ingredients_n: 8, unknown_ingredients_n: 6 };
    expect(toProduct(listed)).not.toHaveProperty('additives');
    expect(toProduct({ ...listed, unknown_ingredients_n: 1 })?.additives).toEqual([]);
    const some = toProduct({ ...cola, ingredients_n: 8, unknown_ingredients_n: 3 });
    expect(some).toMatchObject({ additives: ['e150d', 'e338'], partly: true });
  });

  test('is given better choices only among well described products of its kind', () => {
    const product = toProduct(cola);
    if (!product) throw new Error('not read');
    const good = {
      ...cola,
      nutriscore_score: 1,
      additives_tags: [],
      ingredients_n: 5,
      unknown_ingredients_n: 0,
    };
    const listed = [
      { ...good, code: '10' },
      { ...good, code: '10' },
      { ...good, code: '11', ingredients_text: '' },
      { ...good, code: '12', unknown_ingredients_n: 3 },
      { ...good, code: '13', nutriscore_data: { is_beverage: 0 }, categories_tags: [] },
      { ...good, code: '14', nutriscore_score: 12, additives_tags: ['en:e338'] },
      { ...good, code: '15', additives_tags: ['en:e338'] },
      good,
    ];
    expect(betterOf(product, listed).map((one) => one.id)).toEqual(['10']);
  });

  test('is compared with the narrowest category first', () => {
    expect(alikeIn(['en:snacks', 'en:biscuits', 'en:chocolate-biscuits'])).toEqual([
      'en:chocolate-biscuits',
      'en:biscuits',
    ]);
    expect(alikeIn(['en:snacks', 'en:Alimente "x"'])).toEqual([]);
  });

  test('stays in the list and in the backup, next to what was there before', async () => {
    expect(diary.find('old')?.kcal).toBe(200);
    const product = toProduct(cola, 5);
    if (!product) throw new Error('not read');
    await scans.put(product, { ...product, id: '2', at: 9 });
    expect(scans.get().map((one) => one.id)).toEqual(['2', product.id]);
    const { text } = await makeBackup();
    await scans.remove('2', product.id);
    await restoreBackup(readBackup(text));
    expect(scans.find(product.id)).toEqual(product);
    // Backups from before the scanner have no such list.
    const old = JSON.parse(text);
    delete old.data.scans;
    await restoreBackup(readBackup(JSON.stringify(old)));
    expect(scans.get()).toEqual([]);
    expect(diary.find('old')?.kcal).toBe(200);
  });
});
