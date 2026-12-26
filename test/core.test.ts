import { describe, expect, test } from 'vitest';
import { addDays, addMonths, daysBetween, monthGrid, weekOf } from '../src/core/dates.ts';
import { dailyEnergy, energyOf, proposeTarget, restingEnergy } from '../src/core/energy.ts';
import {
  count,
  formatClock,
  fromUnits,
  readClock,
  readNumber,
  toUnits,
} from '../src/core/format.ts';
import { setLanguage } from '../src/core/language.ts';
import {
  countRecords,
  isFilled,
  lastTime,
  oneRepMax,
  platesFor,
  previousSet,
  recordsOf,
  setMark,
  warmupFor,
  workoutVolume,
} from '../src/core/lifting.ts';
import { amountOf, filled, habits, recipePortion, slotAt, sum } from '../src/core/nutrition.ts';
import { search } from '../src/core/search.ts';
import type { DiaryEntry, Food, Profile, SetEntry, SetKind, Workout } from '../src/core/types.ts';
import { CATALOG, wordsOf } from '../src/data/exercises.ts';
import { foodList } from '../src/data/foods.ts';

let next = 0;
const set = (kg: number, reps: number, kind: SetKind = 'normal', done = true): SetEntry => ({
  id: `s${next++}`,
  kg,
  reps,
  kind,
  done,
});
const workout = (id: string, start: number, exerciseId: string, sets: SetEntry[]): Workout => ({
  id,
  name: id,
  start,
  end: start + 3600_000,
  items: [{ id: `${id}-i`, exerciseId, sets, rest: 120 }],
});

describe('dates', () => {
  test('days move over months, years and the change of the clock', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });
  test('weeks begin on Monday', () => {
    expect(weekOf('2026-12-25')).toBe('2026-12-21');
    expect(weekOf('2026-12-21')).toBe('2026-12-21');
    expect(weekOf('2026-12-27')).toBe('2026-12-21');
  });
  test('a month is drawn in full weeks', () => {
    const cells = monthGrid('2026-12');
    expect(cells.length % 7).toBe(0);
    expect(cells.indexOf('2026-12-01')).toBe(1);
    expect(cells.filter(Boolean)).toHaveLength(31);
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });
});

describe('numbers', () => {
  test('a comma and a point are the same', () => {
    expect(readNumber('82,5')).toBe(82.5);
    expect(readNumber('82.5')).toBe(82.5);
    expect(readNumber('')).toBeUndefined();
    expect(readNumber('.')).toBeUndefined();
    expect(readNumber('8a')).toBeUndefined();
  });
  test('clocks', () => {
    expect(formatClock(95)).toBe('1:35');
    expect(formatClock(3700)).toBe('1:01:40');
    expect(readClock('130')).toBe(90);
    expect(readClock('10000')).toBe(3600);
  });
  test('pounds survive the way there and back', () => {
    expect(toUnits(fromUnits(225, 'lb'), 'lb')).toBe(225);
    expect(toUnits(fromUnits(47.5, 'lb'), 'lb')).toBe(47.5);
  });
  test('Romanian counting', () => {
    setLanguage('ro');
    expect(count(1, 'serie', 'serii')).toBe('1 serie');
    expect(count(0, 'serie', 'serii')).toBe('0 serii');
    expect(count(19, 'serie', 'serii')).toBe('19 serii');
    expect(count(20, 'serie', 'serii')).toBe('20 de serii');
    expect(count(101, 'serie', 'serii')).toBe('101 serii');
    expect(count(120, 'serie', 'serii')).toBe('120 de serii');
    setLanguage('en');
    expect(count(20, 'set', 'sets')).toBe('20 sets');
  });
});

describe('lifting', () => {
  test('estimated one repetition maximum', () => {
    expect(oneRepMax(100, 1)).toBe(100);
    expect(oneRepMax(80, 5)).toBeCloseTo(93.33, 2);
    expect(oneRepMax(20, 30)).toBe(0);
  });
  test('the previous set is found among sets of the same sort', () => {
    const last = workout('a', 1, 'x', [set(40, 5, 'warmup'), set(80, 5), set(82.5, 4)]).items[0];
    const now = [
      set(20, 10, 'warmup'),
      set(40, 5, 'warmup'),
      set(0, 0),
      set(0, 0, 'drop'),
      set(0, 0),
    ];
    expect(previousSet(last, now, 0)?.kg).toBe(40);
    expect(previousSet(last, now, 1)).toBeUndefined();
    expect(previousSet(last, now, 2)?.kg).toBe(80);
    expect(previousSet(last, now, 3)?.kg).toBe(82.5);
    expect(previousSet(last, now, 4)).toBeUndefined();
    expect(now.map((_, at) => setMark(now, at))).toEqual(['W', 'W', '1', 'D', '3']);
  });
  test('last time looks only at earlier workouts', () => {
    const history = [workout('a', 1, 'x', [set(1, 1)]), workout('b', 5, 'x', [set(2, 1)])];
    expect(lastTime(history, 'x')?.workout.id).toBe('b');
    expect(lastTime(history, 'x', 5)?.workout.id).toBe('a');
    expect(lastTime(history, 'y')).toBeUndefined();
  });
  test('records ignore warm-ups and sets that were not done', () => {
    const history = [
      workout('a', 1, 'x', [set(200, 1, 'warmup'), set(80, 5), set(300, 1, 'normal', false)]),
      workout('b', 2, 'x', [set(85, 3), set(70, 10)]),
    ];
    const best = recordsOf(history, 'x', 'weight');
    expect(best.weight?.value).toBe(85);
    expect(best.reps?.value).toBe(10);
    expect(best.max?.workoutId).toBe('b');
    expect(best.max?.value).toBeCloseTo(93.5, 2);
  });
  test('the first workout breaks no records and one workout counts each record once', () => {
    const history = [
      workout('a', 1, 'x', [set(80, 5)]),
      workout('b', 2, 'x', [set(82.5, 5), set(85, 5)]),
      workout('c', 3, 'x', [set(60, 5)]),
    ];
    const found = countRecords(history, () => 'weight');
    expect(found.has('a')).toBe(false);
    expect(found.has('c')).toBe(false);
    const inB = [...(found.get('b')?.values() ?? [])].flat();
    expect(inB.sort()).toEqual(['max', 'volume', 'weight']);
    expect(found.get('b')?.size).toBe(1);
  });
  test('less help is a better record', () => {
    const history = [workout('a', 1, 'x', [set(30, 5)]), workout('b', 2, 'x', [set(20, 5)])];
    expect(recordsOf(history, 'x', 'assisted').assist?.value).toBe(-20);
  });
  test('plates', () => {
    const plates = [25, 20, 15, 10, 5, 2.5, 1.25];
    expect(platesFor(82.5, 20, plates)).toEqual({ side: [25, 5, 1.25], missing: 0 });
    expect(platesFor(20, 20, plates)).toEqual({ side: [], missing: 0 });
    expect(platesFor(15, 20, plates).side).toEqual([]);
    expect(platesFor(61, 20, plates)).toEqual({ side: [20], missing: 1 });
  });
  test('warm-up climbs and stays under the working weight', () => {
    const sets = warmupFor(100, 20, 2.5);
    expect(sets.map((entry) => entry.kg)).toEqual([20, 50, 70, 85]);
    expect(warmupFor(20, 20, 2.5)).toEqual([]);
    for (const entry of warmupFor(32.5, 20, 2.5)) expect(entry.kg).toBeLessThan(32.5);
  });
  test('volume counts done working sets', () => {
    const { items } = workout('a', 1, 'x', [
      set(40, 5, 'warmup'),
      set(80, 5),
      set(80, 5, 'normal', false),
    ]);
    expect(workoutVolume(items, () => 'weight')).toBe(400);
  });
  test('a set can be ticked only when it is filled', () => {
    expect(isFilled(set(0, 5), 'weight')).toBe(true);
    expect(isFilled({ id: 'a', kind: 'normal', reps: 5 }, 'weight')).toBe(false);
    expect(isFilled({ id: 'a', kind: 'normal', sec: 60 }, 'duration')).toBe(true);
  });
});

describe('energy', () => {
  const profile: Profile = {
    formula: 'male',
    birthYear: 2000,
    height: 180,
    activity: 'medium',
    goal: 'keep',
  };
  test('Mifflin-St Jeor', () => {
    expect(restingEnergy(profile, 80, 2026)).toBe(1800);
    expect(dailyEnergy(profile, 80, 2026)).toBe(2790);
  });
  test('the parts add up to the target', () => {
    for (const goal of ['lose', 'keep', 'gain'] as const) {
      for (const kg of [45, 80, 160]) {
        const target = proposeTarget({ ...profile, goal }, kg, 2026);
        expect(Math.abs(energyOf(target) - target.kcal)).toBeLessThanOrEqual(12);
        expect(target.carbs).toBeGreaterThan(0);
      }
    }
  });
  test('never proposes less than the floor', () => {
    const small: Profile = {
      ...profile,
      formula: 'female',
      height: 150,
      birthYear: 1950,
      activity: 'low',
      goal: 'lose',
    };
    expect(proposeTarget(small, 42, 2026).kcal).toBe(1200);
  });
});

describe('food', () => {
  const food = foodList().find((entry) => entry.name === 'Banana') as Food;
  test('amounts', () => {
    expect(amountOf(food, 120)).toEqual({
      kcal: 107,
      protein: 1.3,
      carbs: 27.4,
      fat: 0.4,
      fiber: 3.1,
    });
    expect(sum([amountOf(food, 100), amountOf(food, 100)]).kcal).toBe(178);
    expect(recipePortion({ portions: 2, items: [{ food, grams: 200 }] }).kcal).toBe(89);
  });
  test('fiber that is not known stays unknown, and the rest is still added up', () => {
    const plain = { kcal: 100, protein: 1, carbs: 2, fat: 3 };
    expect(sum([plain]).fiber).toBeUndefined();
    expect(sum([plain, { ...plain, fiber: 2.5 }, { ...plain, fiber: 1 }]).fiber).toBe(3.5);
  });
  test('any number can be written alone', () => {
    expect(filled({ kcal: 250 })).toEqual({ kcal: 250, protein: 0, carbs: 0, fat: 0 });
    expect(filled({ protein: 20 }).kcal).toBe(80);
    expect(filled({ fiber: 5 })).toMatchObject({ kcal: 10, fiber: 5 });
    // A zero that was typed is kept.
    expect(filled({ kcal: 0, protein: 20 }).kcal).toBe(0);
  });
  test('the meal of the hour', () => {
    expect([8, 13, 17, 20, 23, 2].map(slotAt)).toEqual([
      'breakfast',
      'lunch',
      'snack',
      'dinner',
      'snack',
      'snack',
    ]);
  });
  test('habits keep the last amount and prefer the same meal', () => {
    const now = 100 * 86_400_000;
    const entry = (
      id: string,
      foodId: string,
      slot: DiaryEntry['slot'],
      ago: number,
      grams: number,
    ) => ({
      id,
      foodId,
      slot,
      grams,
      at: now - ago * 86_400_000,
      name: foodId,
      day: '',
      kcal: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
    const list = habits(
      [
        entry('1', 'oats', 'breakfast', 3, 50),
        entry('2', 'oats', 'breakfast', 1, 60),
        entry('3', 'soup', 'lunch', 1, 300),
      ],
      'breakfast',
      now,
    );
    expect(list.map((item) => item.id)).toEqual(['2', '3']);
  });
  test('the list of foods makes sense', () => {
    expect(new Set(foodList().map((entry) => entry.id)).size).toBe(foodList().length);
    for (const entry of foodList()) {
      const { kcal, protein, carbs, fat, fiber } = entry.per100;
      expect([kcal, protein, carbs, fat, fiber].every(Number.isFinite), entry.name).toBe(true);
      expect(protein + carbs + fat, entry.name).toBeLessThanOrEqual(101);
      expect(
        entry.portions.length > 0 && entry.portions.every((p) => p.name && p.grams > 0),
        entry.name,
      ).toBe(true);
      // Fibre and alcohol explain small differences; more than that is a typing mistake.
      const alcohol = /alcool/.test(entry.words ?? '');
      if (!alcohol)
        expect(Math.abs(energyOf(entry.per100) - kcal), entry.name).toBeLessThanOrEqual(
          Math.max(14, kcal * 0.2),
        );
    }
  });
});

describe('exercises', () => {
  test('every exercise is complete and has its own address', () => {
    expect(CATALOG.length).toBeGreaterThan(200);
    expect(new Set(CATALOG.map((entry) => entry.id)).size).toBe(CATALOG.length);
    for (const entry of CATALOG) {
      expect(entry.steps, entry.name).toHaveLength(3);
      expect(wordsOf(entry), entry.name).not.toMatch(/undefined/);
      expect(entry.words, entry.name).toBeTruthy();
    }
  });
  test('the search understands both languages', () => {
    const find = (query: string) =>
      search(query, CATALOG, (entry) => [entry.name, wordsOf(entry)]).map((entry) => entry.name);
    expect(find('bench press')[0]).toMatch(/^Bench Press/);
    expect(find('genuflexiuni bara')).toContain('Squat (Barbell)');
    expect(find('flotari')).toContain('Push Up');
    expect(find('chest dumbbell')).toContain('Chest Fly (Dumbbell)');
    expect(find('abs')).toContain('Crunch');
    expect(find('piept gantere')).toContain('Chest Fly (Dumbbell)');
    expect(find('qqq')).toEqual([]);
  });
});
