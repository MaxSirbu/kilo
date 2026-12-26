import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { addDays, dayOf } from '../src/core/dates.ts';
import { recipePortion, sum } from '../src/core/nutrition.ts';
import type { Food, Profile, Recipe } from '../src/core/types.ts';
import { makeBackup, readBackup, restoreBackup } from '../src/data/backup.ts';
import { CATALOG } from '../src/data/exercises.ts';
import { foodList } from '../src/data/foods.ts';
import {
  copyFromDayBefore,
  eat,
  eatAgain,
  eatNumbers,
  eatRecipe,
  entryName,
  foodOf,
  mealOf,
  saveAsRecipe,
} from '../src/data/meals.ts';
import { PICTURES } from '../src/data/pictures.ts';
import { toFood } from '../src/data/products.ts';
import { addSamples } from '../src/data/samples.ts';
import {
  ALL,
  changeSettings,
  diary,
  foods,
  load,
  measurements,
  recipes,
  settings,
  templates,
} from '../src/data/store.ts';
import { refreshTarget, targetFor } from '../src/data/target.ts';

const TODAY = dayOf(Date.now());
const lunch = { day: TODAY, slot: 'lunch' } as const;
const rice = foodList().find((food) => food.name === 'Boiled white rice') as Food;
const product: Food = {
  id: 'off:594',
  name: 'Lapte',
  brand: 'Zuzu',
  barcode: '594',
  unit: 'ml',
  per100: { kcal: 62, protein: 3.2, carbs: 4.7, fat: 3.5 },
  portions: [{ name: 'serving', grams: 200 }],
  source: 'off',
};

beforeEach(async () => {
  for (const one of Object.values(ALL)) await one.remove(...one.get().map((entry) => entry.id));
});

describe('writing down meals', () => {
  test('counts the amount and keeps the product for the next time', () => {
    const entry = eat(product, 250, lunch);
    expect(entry).toMatchObject({ name: 'Lapte, Zuzu', grams: 250, unit: 'ml', kcal: 155 });
    expect(foodOf('off:594')).toEqual(product);
    eat(rice, 100, lunch);
    // The built-in list is not copied to the person's own foods.
    expect(foods.get()).toHaveLength(1);
  });

  test('copies a meal of the day before without touching it', () => {
    const before = { day: addDays(TODAY, -1), slot: 'lunch' } as const;
    eat(rice, 180, before);
    eatNumbers('Supă', { kcal: 210, protein: 9, carbs: 24, fat: 8 }, before);
    eat(rice, 50, { ...before, slot: 'dinner' });
    const copies = copyFromDayBefore(lunch);
    expect(copies.map((entry) => entry.name)).toEqual(['Boiled white rice', 'Supă']);
    expect(mealOf(diary.get(), lunch)).toHaveLength(2);
    expect(mealOf(diary.get(), before)).toHaveLength(2);
    expect(new Set(diary.get().map((entry) => entry.id)).size).toBe(5);
  });

  test('writes the same thing again in another meal', () => {
    const first = eat(rice, 180, lunch);
    const again = eatAgain(first, { day: TODAY, slot: 'snack' });
    expect(again).toMatchObject({ slot: 'snack', grams: 180, kcal: first.kcal });
    expect(again.id).not.toBe(first.id);
  });
});

describe('numbers for the whole day', () => {
  const day = { day: TODAY, slot: 'day' } as const;

  test('count in the day and in no meal', () => {
    const entry = eatNumbers('', { kcal: 300, protein: 20, carbs: 0, fat: 0 }, day);
    eat(rice, 100, lunch);
    expect(entryName(entry)).toBe('Quick add');
    expect(mealOf(diary.get(), lunch)).toHaveLength(1);
    expect(mealOf(diary.get(), day)).toEqual([entry]);
    expect(sum(diary.get()).kcal).toBe(430);
  });

  test('survive a backup', async () => {
    await eatNumbers('', { kcal: 300, protein: 0, carbs: 0, fat: 0 }, day);
    await diary.put(...diary.get());
    const { text } = await makeBackup();
    await restoreBackup(readBackup(text));
    expect(mealOf(diary.get(), day)).toMatchObject([{ kcal: 300, slot: 'day' }]);
  });
});

describe('fiber', () => {
  test('reaches days and recipes from before it was counted', async () => {
    const { fiber: _, ...per100 } = rice.per100;
    const old = { ...eat(rice, 200, lunch), fiber: undefined };
    await diary.put(old);
    await recipes.put({
      id: 'r',
      name: 'Rice',
      portions: 1,
      items: [{ food: { ...rice, per100 }, grams: 200 }],
    });
    const { target } = settings.get();
    await changeSettings({ target: { ...target, kcal: 2200, fiber: undefined } });
    await load();
    expect(diary.find(old.id)?.fiber).toBe(0.8);
    expect(recipePortion(recipes.get()[0] as Recipe).fiber).toBe(0.8);
    expect(settings.get().target.fiber).toBe(31);
  });

  test('of a product is read, or left unknown', () => {
    const milk = { code: '1', product_name: 'X', nutriments: { 'energy-kcal_100g': 50 } };
    expect(toFood(milk)?.per100.fiber).toBeUndefined();
    const oats = { ...milk, nutriments: { ...milk.nutriments, fiber_100g: '9.96' } };
    expect(toFood(oats)?.per100.fiber).toBe(10);
  });
});

describe('recipes from a meal', () => {
  test('one portion has the calories of the meal', () => {
    const recipe = saveAsRecipe('Prânz', [
      eat(rice, 180, lunch),
      eat(product, 200, lunch),
      eatNumbers('Sos', { kcal: 90, protein: 1, carbs: 4, fat: 8 }, lunch),
    ]);
    const all = mealOf(diary.get(), lunch).reduce((sum, entry) => sum + entry.kcal, 0);
    expect(Math.abs(recipePortion(recipe).kcal - all)).toBeLessThan(2);
    expect(recipes.get()).toHaveLength(1);
  });

  test('half of a recipe inside another keeps its half', () => {
    const soup = saveAsRecipe('Supă', [eat(rice, 200, lunch)]);
    const half = eatRecipe(soup, 0.5, lunch);
    const next = saveAsRecipe('Meniu', [half]);
    expect(next.items[0]?.grams).toBe(100);
  });
});

describe('the daily target', () => {
  const now = new Date(2026, 5, 1).getTime();
  const profile = (birthYear: number, goal: Profile['goal']): Profile => ({
    formula: 'average',
    birthYear,
    height: 170,
    activity: 'light',
    goal,
  });

  test('asks an adult who wants to lose weight to eat less', () => {
    expect(targetFor(profile(1990, 'lose'), 80, now).kcal).toBeLessThan(
      targetFor(profile(1990, 'keep'), 80, now).kcal,
    );
  });

  test('never asks that of someone under 18', () => {
    expect(targetFor(profile(2010, 'lose'), 60, now)).toEqual(
      targetFor(profile(2010, 'keep'), 60, now),
    );
  });

  test('follows the weight, but not over a target written by hand', () => {
    const weigh = (id: string, day: string, value: number) =>
      measurements.put({ id, kind: 'weight', day, value });
    weigh('a', '2026-01-01', 90);
    changeSettings({ profile: profile(1990, 'keep'), targetByHand: false });
    refreshTarget();
    const heavy = settings.get().target.kcal;
    weigh('b', '2026-02-01', 75);
    refreshTarget();
    expect(settings.get().target.kcal).toBeLessThan(heavy);

    const mine = { kcal: 2000, protein: 150, carbs: 200, fat: 60 };
    changeSettings({ target: mine, targetByHand: true });
    weigh('c', '2026-03-01', 60);
    refreshTarget();
    expect(settings.get().target).toEqual(mine);
  });
});

describe('the lists that come with the app', () => {
  const ids = new Set(CATALOG.map((exercise) => exercise.id));

  test('every picture and every example belongs to a known exercise', () => {
    expect([...PICTURES.keys()].filter((id) => !ids.has(id))).toEqual([]);
    addSamples();
    const used = templates.get().flatMap((one) => one.items.map((item) => item.exerciseId));
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((id) => !ids.has(id))).toEqual([]);
  });

  test('the calories of the foods agree with their macronutrients', () => {
    // Fibre, alcohol and organic acids make some difference, a typing mistake makes more.
    const wrong = foodList()
      .filter(({ name, per100: { kcal, protein, carbs, fat } }) => {
        const counted = protein * 4 + carbs * 4 + fat * 9;
        return (
          !/^(alcohol-free beer|beer|red wine|white wine|spirits)/i.test(name) &&
          Math.abs(counted - kcal) > Math.max(25, kcal * 0.25)
        );
      })
      .map((food) => `${food.name} ${food.per100.kcal}`);
    expect(wrong).toEqual([]);
  });
});
