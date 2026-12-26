import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import { joinSuperset, removeItem, restAfter, shapeChanged } from '../src/core/editing.ts';
import type { Template, Workout } from '../src/core/types.ts';
import { makeBackup, makeCsv, readBackup, restoreBackup } from '../src/data/backup.ts';
import { toFood } from '../src/data/products.ts';
import {
  change,
  changeItems,
  finish,
  makeItems,
  moveRest,
  nextSet,
  start,
  tick,
} from '../src/data/session.ts';
import {
  ALL,
  active,
  load,
  measurements,
  settings,
  templates,
  workouts,
} from '../src/data/store.ts';
import { fillDemo } from '../src/dev/demo.ts';

const BENCH = 'bench-press-barbell';
const ROW = 'bent-over-row-barbell';

beforeEach(async () => {
  for (const one of Object.values(ALL)) await one.remove(...one.get().map((entry) => entry.id));
  await active.set(null);
});

const past = (sets: [kg: number, reps: number][], at = 1000): Workout => ({
  id: `w${at}`,
  name: 'Push',
  start: at,
  end: at + 1000,
  items: [
    {
      id: 'i',
      exerciseId: BENCH,
      rest: 90,
      sets: sets.map(([kg, reps], n) => ({
        id: `${at}-${n}`,
        kind: 'normal' as const,
        kg,
        reps,
        done: true,
      })),
    },
  ],
});

describe('a workout', () => {
  test('one tap repeats last time, starts the rest and is saved', async () => {
    workouts.put(
      past([
        [80, 5],
        [80, 5],
      ]),
    );
    start();
    changeItems(() => makeItems([BENCH]));
    const item = active.get()!.items[0]!;
    expect(item.sets).toHaveLength(2);
    const result = tick(item.id, item.sets[0]!.id, 5000);
    expect(result).toMatchObject({ done: true, filled: true, rest: 120, records: [] });
    expect(active.get()!.items[0]!.sets[0]).toMatchObject({ kg: 80, reps: 5, done: true });
    expect(active.get()!.rest?.until).toBe(125_000);
    moveRest(-15, 5000);
    expect(active.get()!.rest?.until).toBe(110_000);
    expect(nextSet(active.get()!)).toBe('Bench Press (Barbell), set 2');

    // The app is closed and opened again.
    await active.set(active.get());
    active.fill(null);
    await load();
    expect(active.get()!.items[0]!.sets[0]!.done).toBe(true);
  });

  test('a set without numbers cannot be ticked when nothing is known', () => {
    start();
    changeItems(() => makeItems([BENCH]));
    const item = active.get()!.items[0]!;
    expect(tick(item.id, item.sets[0]!.id).filled).toBe(false);
    expect(active.get()!.items[0]!.sets[0]!.done).toBeFalsy();
  });

  test('a record is told once, and taking the tick back stops the rest', () => {
    workouts.put(past([[80, 5]]));
    start();
    changeItems(() =>
      makeItems([BENCH]).map((item) => ({
        ...item,
        sets: [...item.sets, { id: 'x', kind: 'normal' as const }],
      })),
    );
    const item = active.get()!.items[0]!;
    changeItems((items) =>
      items.map((one) => ({ ...one, sets: one.sets.map((set) => ({ ...set, kg: 85, reps: 5 })) })),
    );
    expect(tick(item.id, item.sets[0]!.id).records).toEqual(['max', 'weight', 'volume']);
    expect(tick(item.id, 'x').records).toEqual([]);
    tick(item.id, 'x');
    expect(active.get()!.rest).toBeUndefined();
  });

  test('finishing keeps only what was done and moves the template forward', () => {
    const template: Template = {
      id: 't',
      name: 'Push',
      order: 0,
      items: past([
        [80, 5],
        [80, 5],
      ]).items,
    };
    templates.put(template);
    start(template);
    expect(active.get()!.items[0]!.sets.every((set) => !set.done)).toBe(true);
    expect(finish()).toBeUndefined();
    expect(active.get()).not.toBeNull();
    const item = active.get()!.items[0]!;
    changeItems((items) =>
      items.map((one) => ({ ...one, sets: one.sets.map((set) => ({ ...set, kg: 82.5 })) })),
    );
    tick(item.id, item.sets[0]!.id);
    const saved = finish(9e12)!;
    expect(saved.items[0]!.sets).toHaveLength(1);
    expect(templates.find('t')!.items[0]!.sets.map((set) => set.kg)).toEqual([82.5, 80]);
    expect(shapeChanged(template, saved.items)).toBe(true);
    expect(active.get()).toBeNull();
  });

  test('in a superset the rest comes after the last exercise', () => {
    start();
    changeItems(() => makeItems([BENCH, 'squat-barbell', ROW]));
    const [bench, , row] = active.get()!.items;
    changeItems((items) => joinSuperset(items, [bench!.id, row!.id]));
    const items = active.get()!.items;
    expect(items.map((item) => item.exerciseId)).toEqual([BENCH, ROW, 'squat-barbell']);
    expect(restAfter(items, bench!.id, bench!.sets[0]!.id)).toBe(0);
    expect(restAfter(items, row!.id, row!.sets[0]!.id)).toBe(120);
    expect(removeItem(items, row!.id).every((item) => item.superset === undefined)).toBe(true);
    change((workout) => workout);
  });
});

describe('the backup', () => {
  test('takes back everything a full app holds', async () => {
    await fillDemo();
    const counts = () => Object.values(ALL).map((one) => one.get().length);
    const before = counts();
    const { text } = await makeBackup();
    await workouts.remove(...workouts.get().map((one) => one.id));
    await restoreBackup(readBackup(text));
    expect(counts()).toEqual(before);
    expect(workouts.get().length).toBeGreaterThan(20);
  });

  test('goes to a file and back', async () => {
    workouts.put(past([[80, 5]]));
    await measurements.put({ id: 'm', kind: 'weight', day: '2026-12-25', value: 80.5 });
    await settings.set({ ...settings.get(), weeklyGoal: 5 });
    const { text } = await makeBackup();
    await workouts.remove('w1000');
    await settings.set({ ...settings.get(), weeklyGoal: 2 });
    await restoreBackup(readBackup(text));
    expect(workouts.get()).toHaveLength(1);
    expect(measurements.get()[0]!.value).toBe(80.5);
    expect(settings.get().weeklyGoal).toBe(5);
  });
  test('a wrong file is refused', () => {
    expect(() => readBackup('hello')).toThrow(/Kilo backup/);
    expect(() => readBackup('{"app":"other","data":{}}')).toThrow(/Kilo backup/);
    expect(() => readBackup('null')).toThrow(/Kilo backup/);
    expect(() => readBackup('{"app":"kilo","version":99,"data":{}}')).toThrow(/newer version/);
    const broken = { id: 'a', name: 'Push', start: 1, end: 2, items: [{ id: 'b' }] };
    expect(() =>
      readBackup(JSON.stringify({ app: 'kilo', version: 1, data: { workouts: [broken] } })),
    ).toThrow(/incomplete/);
    expect(() => readBackup('{"app":"kilo","version":1,"data":{"workouts":[{}]}}')).toThrow(
      /incomplete/,
    );
  });
  test('the table has a row for each set', () => {
    workouts.put({
      ...past([
        [80, 5],
        [82.5, 4],
      ]),
      name: '=Push, "A"',
    });
    const rows = makeCsv().text.trim().split('\r\n');
    expect(rows).toHaveLength(3);
    expect(rows[2]).toContain('"\'=Push, ""A""",Bench Press (Barbell),2,normal,82.5,4');
  });
});

describe('products', () => {
  test('are read from Open Food Facts', () => {
    expect(
      toFood({
        code: '594',
        product_name: 'Iaurt',
        brands: ['xx:danone'],
        quantity: '330 ml',
        serving_quantity: '125',
        nutriments: {
          'energy-kj_100g': 280,
          proteins_100g: 2.94,
          carbohydrates_100g: 11.7,
          fat_100g: '1',
        },
      }),
    ).toEqual({
      id: 'off:594',
      name: 'Iaurt',
      brand: 'danone',
      barcode: '594',
      unit: 'ml',
      per100: { kcal: 67, protein: 2.9, carbs: 11.7, fat: 1 },
      portions: [{ name: 'serving', grams: 125 }],
      source: 'off',
    });
    expect(toFood({ code: '1', product_name: 'Apă' })).toBeUndefined();
    expect(toFood({ code: '1', nutriments: { 'energy-kcal_100g': 5 } })).toBeUndefined();
  });
});
