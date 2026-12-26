import { addDays, dateOf, dayOf } from '../core/dates.ts';
import { copyItems } from '../core/editing.ts';
import { newId } from '../core/id.ts';
import { amountOf, recipePortion } from '../core/nutrition.ts';
import type { DiaryEntry, MealSlot, Measurement, Recipe, Workout } from '../core/types.ts';
import { foodList } from '../data/foods.ts';
import { trackingOf } from '../data/library.ts';
import { addSamples } from '../data/samples.ts';
import {
  ALL,
  active,
  changeSettings,
  diary,
  measurements,
  recipes,
  templates,
  workouts,
} from '../data/store.ts';

/** A person who does not exist, for looking at full screens and for the pictures in the README. */

// The same numbers at every run, so two pictures can be compared.
let seed = 20;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (low: number, high: number) => low + random() * (high - low);
const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)] as T;

/** Weight at the beginning, what is added each week, and the smallest step. */
const LIFTS: Record<string, [kg: number, weekly: number, step: number]> = {
  'bench-press-barbell': [60, 1.35, 2.5],
  'overhead-press-dumbbell': [14, 0.35, 2],
  'incline-bench-press-dumbbell': [18, 0.45, 2],
  'lateral-raise-dumbbell': [7, 0.2, 1],
  'tricep-pushdown-cable': [22.5, 0.7, 2.5],
  'deadlift-barbell': [90, 2.6, 2.5],
  'lat-pulldown-cable': [50, 1, 5],
  'seated-row-cable': [45, 1, 5],
  'face-pull-cable': [15, 0.4, 2.5],
  'bicep-curl-dumbbell': [10, 0.25, 1],
  'squat-barbell': [70, 2.1, 2.5],
  'romanian-deadlift-barbell': [60, 1.6, 2.5],
  'leg-press-machine': [110, 3, 10],
  'lying-leg-curl-machine': [30, 0.8, 5],
  'standing-calf-raise-machine': [50, 1.4, 5],
};

const food = (name: string) => {
  const found = foodList().find((one) => one.name === name);
  if (!found) throw new Error(`There is no food called ${name}`);
  return found;
};

export async function fillDemo(now = Date.now()) {
  for (const table of Object.values(ALL)) {
    await table.remove(...table.get().map((entry) => entry.id));
  }
  active.set(null);
  changeSettings({ language: 'en' });
  addSamples();
  const [push, pull, legs] = templates.get();
  if (!push || !pull || !legs) throw new Error('The sample templates are missing');
  const plan = [push, pull, legs];
  const today = dayOf(now);
  const past: Workout[] = [];

  let turn = 0;
  for (let back = 98; back > 0; back--) {
    const day = addDays(today, -back);
    // Monday, Wednesday and Friday, with a missed one now and then.
    if (![1, 3, 5].includes(dateOf(day).getDay()) || random() < 0.07) continue;
    const template = plan[turn++ % plan.length] ?? push;
    const week = (98 - back) / 7;
    const start = dateOf(day).getTime() + between(5.2, 7) * 3_600_000;
    past.push({
      id: newId(),
      name: template.name,
      templateId: template.id,
      start,
      end: start + between(52, 78) * 60_000,
      items: copyItems(template.items).map((item) => {
        const [kg, weekly, step] = LIFTS[item.exerciseId] ?? [20, 0.5, 2.5];
        const weight = Math.round((kg + weekly * week + between(-0.6, 0.6)) / step) * step;
        return {
          ...item,
          sets: item.sets.map((set, at) => ({
            ...set,
            done: true,
            ...(trackingOf(item.exerciseId) === 'weight' && {
              kg: weight,
              reps: Math.max(3, (set.reps ?? 8) - (at === 2 && random() < 0.6 ? 1 : 0)),
            }),
          })),
        };
      }),
    });
  }
  workouts.put(...past);
  templates.put(
    ...plan.map((template) => {
      const last = past.findLast((workout) => workout.templateId === template.id);
      return last
        ? { ...template, folder: undefined, items: copyItems(last.items), usedAt: last.end }
        : template;
    }),
  );

  const shake: Recipe = {
    id: newId(),
    name: 'Banana oatmeal',
    portions: 2,
    items: [
      { food: food('Oats'), grams: 100 },
      { food: food('Milk 1.5%'), grams: 400 },
      { food: food('Banana'), grams: 120 },
      { food: food('Peanut butter'), grams: 30 },
    ],
  };
  recipes.put(shake);

  type Meal = Exclude<MealSlot, 'day'>;
  const MEALS: Record<
    Exclude<MealSlot, 'day'>,
    [hour: number, meals: [name: string, grams: number][][]]
  > = {
    breakfast: [
      8,
      [
        [
          ['Boiled egg', 150],
          ['Whole wheat bread', 70],
          ['Feta', 40],
          ['Tomatoes', 120],
        ],
        [
          ['Greek yogurt 10%', 200],
          ['Granola', 50],
          ['Blueberries', 80],
        ],
      ],
    ],
    lunch: [
      13,
      [
        [
          ['Grilled chicken breast', 180],
          ['Boiled white rice', 220],
          ['Lettuce', 80],
        ],
        [
          ['Pork tenderloin', 170],
          ['Baked potatoes', 260],
          ['Cucumbers', 120],
        ],
        [
          ['Lean beef, cooked', 150],
          ['Cooked pasta', 240],
          ['Parmesan', 16],
        ],
      ],
    ],
    dinner: [
      19.5,
      [
        [
          ['Baked salmon', 160],
          ['Broccoli', 200],
          ['Boiled white rice', 150],
        ],
        [
          ['Omelette', 240],
          ['Whole wheat bread', 60],
          ['Bell pepper', 100],
        ],
        [
          ['Cottage cheese', 250],
          ['Boiled potatoes', 250],
          ['Sour cream 20%', 40],
        ],
      ],
    ],
    snack: [
      16.5,
      [
        [
          ['Banana', 120],
          ['Almonds', 30],
        ],
        [
          ['Apple', 180],
          ['Skyr', 150],
        ],
      ],
    ],
  };
  const eaten: DiaryEntry[] = [];
  for (let back = 40; back >= 0; back--) {
    const day = addDays(today, -back);
    if (back > 0 && random() < 0.05) continue;
    for (const [slot, [hour, meals]] of Object.entries(MEALS) as [Meal, (typeof MEALS)[Meal]][]) {
      // The day of the pictures is not over yet.
      if (back === 0 && (slot === 'dinner' || slot === 'snack')) continue;
      const at = dateOf(day).getTime() + (hour - 12) * 3_600_000;
      if (slot === 'breakfast' && random() < 0.4) {
        eaten.push({
          id: newId(),
          day,
          slot,
          at,
          name: shake.name,
          recipeId: shake.id,
          portions: 1,
          ...recipePortion(shake),
        });
        continue;
      }
      pick(meals).forEach(([name, amount], order) => {
        const one = food(name);
        const grams = Math.round((amount * between(0.85, 1.15)) / 5) * 5;
        eaten.push({
          id: newId(),
          day,
          slot,
          at: at + order,
          name,
          grams,
          unit: one.unit,
          foodId: one.id,
          ...amountOf(one, grams),
        });
      });
    }
  }
  diary.put(...eaten);

  const list: Measurement[] = [];
  for (let back = 98; back >= 0; back -= 3) {
    list.push({
      id: newId(),
      kind: 'weight',
      day: addDays(today, -back),
      value: Math.round((79.6 + (back / 98) * 4.4 + between(-0.4, 0.4)) * 10) / 10,
    });
  }
  for (const [at, value] of [88.5, 87, 86, 84.5].entries()) {
    list.push({ id: newId(), kind: 'waist', day: addDays(today, -90 + at * 28), value });
  }
  measurements.put(...list);
  await changeSettings({
    welcomed: true,
    profile: { formula: 'average', birthYear: 1994, height: 178, activity: 'medium', goal: 'lose' },
    target: { kcal: 2150, protein: 155, carbs: 232, fat: 67, fiber: 30 },
    targetByHand: false,
  });
}
