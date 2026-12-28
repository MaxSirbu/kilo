import type { Table } from './db.ts';

/**
 * What the pages count on in every row of a backup. A file changed by hand or cut in half must be
 * refused before it replaces good data, or the app would stop at every start.
 */

type Row = Record<string, unknown>;
type Check = (value: unknown) => boolean;

const text: Check = (value) => typeof value === 'string';
const number: Check = (value) => typeof value === 'number' && Number.isFinite(value);
const day: Check = (value) => text(value) && /^\d{4}-\d\d-\d\d$/.test(value as string);
const maybe =
  (check: Check): Check =>
  (value) =>
    value === undefined || value === null || check(value);
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const shape =
  (fields: Record<string, Check>): Check =>
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    Object.entries(fields).every(([name, check]) => check((value as Row)[name]));

const nutrients = {
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  fiber: maybe(number),
};
const set = shape({
  id: text,
  kind: text,
  kg: maybe(number),
  reps: maybe(number),
  sec: maybe(number),
  km: maybe(number),
});
const items = listOf(shape({ id: text, exerciseId: text, sets: listOf(set), rest: number }));
const food = shape({
  id: text,
  name: text,
  unit: text,
  per100: shape(nutrients),
  portions: listOf(shape({ name: text, grams: number })),
});

export const SHAPES: Record<Table, Check> = {
  workouts: shape({ id: text, name: text, start: number, end: number, items }),
  templates: shape({ id: text, name: text, order: number, items }),
  exercises: shape({
    id: text,
    name: text,
    muscle: text,
    also: listOf(text),
    equipment: text,
    tracking: text,
    steps: listOf(text),
    words: text,
  }),
  exerciseSettings: shape({ id: text }),
  diary: shape({ id: text, day, slot: text, name: text, at: number, ...nutrients }),
  foods: food,
  recipes: shape({
    id: text,
    name: text,
    portions: number,
    items: listOf(shape({ food, grams: number })),
  }),
  measurements: shape({ id: text, kind: text, day, value: number }),
  scans: shape({
    id: text,
    at: number,
    name: text,
    kind: text,
    facts: shape({}),
    points: maybe(number),
    additives: maybe(listOf(text)),
    allergens: listOf(text),
    categories: listOf(text),
    food: maybe(food),
  }),
};
