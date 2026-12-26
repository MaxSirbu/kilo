import 'fake-indexeddb/auto';
import { afterEach, describe, expect, test } from 'vitest';
import {
  decimalMark,
  formatDay,
  formatDayYear,
  formatForField,
  formatNumber,
  nameOfDay,
  readNumber,
} from '../src/core/format.ts';
import { languageNow, setLanguage } from '../src/core/language.ts';
import { search } from '../src/core/search.ts';
import { makeBackup, readBackup, restoreBackup } from '../src/data/backup.ts';
import { CATALOG, EQUIPMENT, MUSCLES, stepsOf } from '../src/data/exercises.ts';
import { foodList, listedFood } from '../src/data/foods.ts';
import { eat, entryName } from '../src/data/meals.ts';
import { toFood } from '../src/data/products.ts';
import { changeSettings, DEFAULTS, settings } from '../src/data/store.ts';

const ROMANIAN = /[ăâîșț]/i;

afterEach(() => changeSettings({ language: 'en' }));

describe('the language', () => {
  test('is English until the settings say Romanian', () => {
    expect(DEFAULTS.language).toBe('en');
    expect(languageNow()).toBe('en');
    expect(MUSCLES.chest).toBe('Chest');
    changeSettings({ language: 'ro' });
    expect(languageNow()).toBe('ro');
    expect(MUSCLES.chest).toBe('Piept');
  });

  test('changes numbers and dates', () => {
    const read = () => [formatNumber(1234.5), formatForField(1234.5), decimalMark()];
    expect(read()).toEqual(['1,234.5', '1234.5', '.']);
    expect(formatDay('2026-12-25')).toMatch(/^Friday,? 25 December$/);
    expect(formatDayYear('2026-12-25')).toBe('25 Dec 2026');
    expect(nameOfDay('2026-12-24', '2026-12-25')).toBe('Yesterday');
    setLanguage('ro');
    expect(read()).toEqual(['1.234,5', '1234,5', ',']);
    expect(formatDay('2026-12-25')).toBe('Vineri, 25 decembrie');
    expect(nameOfDay('2026-12-24', '2026-12-25')).toBe('Ieri');
  });

  test('a typed number is read back the same in both', () => {
    for (const language of ['en', 'ro'] as const) {
      setLanguage(language);
      expect(readNumber(formatForField(1234.5))).toBe(1234.5);
    }
  });

  test('a backup from before there were two languages does not change it', async () => {
    changeSettings({ language: 'ro' });
    const { text } = await makeBackup();
    const old = JSON.parse(text);
    old.settings.language = undefined;
    await restoreBackup(readBackup(JSON.stringify(old)));
    expect(settings.get().language).toBe('ro');
  });
});

describe('the lists', () => {
  test('a food is the same one in both languages', () => {
    const english = foodList();
    expect(english.filter((food) => ROMANIAN.test(food.name))).toEqual([]);
    expect(
      english.flatMap((food) => food.portions).filter((one) => ROMANIAN.test(one.name)),
    ).toEqual([]);
    expect(new Set(english.map((food) => food.name)).size).toBe(english.length);
    // Entries written before the list was translated keep pointing to their food.
    expect(listedFood('list:Banană')?.name).toBe('Banana');
    const entry = eat(english[0]!, 100, { day: '2026-12-25', slot: 'lunch' });
    expect(entryName(entry)).toBe('Boiled egg');
    setLanguage('ro');
    expect(entryName(entry)).toBe('Ou fiert');
    expect(listedFood('list:Banană')?.name).toBe('Banană');
    expect(foodList().map((food) => food.id)).toEqual(english.map((food) => food.id));
    expect(foodList().map((food) => food.per100)).toEqual(english.map((food) => food.per100));
  });

  test('foods are found by their name in the other language', () => {
    const find = (query: string) =>
      search(query, foodList(), (food) => [food.name, food.words]).map((food) => food.name);
    expect(find('banana')[0]).toBe('Banana');
    expect(find('orez')).toContain('Boiled white rice');
    setLanguage('ro');
    expect(find('rice')).toContain('Orez alb fiert');
  });

  test('exercises are explained in both languages', () => {
    const english = CATALOG.map(stepsOf);
    expect(english.flat().filter((step) => ROMANIAN.test(step))).toEqual([]);
    expect(Object.values(EQUIPMENT).filter((name) => ROMANIAN.test(name))).toEqual([]);
    setLanguage('ro');
    CATALOG.forEach((exercise, at) => {
      expect(stepsOf(exercise), exercise.name).toHaveLength(3);
      expect(stepsOf(exercise), exercise.name).not.toEqual(english[at]);
    });
  });

  test('products take the name in the language of the app', () => {
    const product = {
      code: '1',
      product_name: 'Lait',
      product_name_en: 'Milk',
      product_name_ro: 'Lapte',
      nutriments: { 'energy-kcal_100g': 60 },
    };
    expect(toFood(product)?.name).toBe('Milk');
    setLanguage('ro');
    expect(toFood(product)?.name).toBe('Lapte');
    expect(toFood({ ...product, product_name_ro: '' })?.name).toBe('Lait');
  });
});
