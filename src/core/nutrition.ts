import { labelEnergy } from './energy.ts';
import type { DiaryEntry, Food, MealSlot, Nutrients, Recipe } from './types.ts';

export const NOTHING: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

const tenth = (value: number) => Math.round(value * 10) / 10;

export function scale(value: Nutrients, part: number): Nutrients {
  return {
    kcal: Math.round(value.kcal * part),
    protein: tenth(value.protein * part),
    carbs: tenth(value.carbs * part),
    fat: tenth(value.fat * part),
    ...(value.fiber !== undefined && { fiber: tenth(value.fiber * part) }),
  };
}

/** What somebody typed. Calories left empty are counted from the rest. */
export function filled({
  kcal,
  protein = 0,
  carbs = 0,
  fat = 0,
  fiber,
}: Partial<Nutrients>): Nutrients {
  const parts = { protein, carbs, fat, ...(fiber !== undefined && { fiber }) };
  return { kcal: kcal ?? Math.round(labelEnergy(parts)), ...parts };
}

export const amountOf = (food: Pick<Food, 'per100'>, grams: number) =>
  scale(food.per100, grams / 100);

export function sum(list: Iterable<Nutrients>): Nutrients {
  const total = { ...NOTHING };
  for (const entry of list) {
    total.kcal += entry.kcal;
    total.protein += entry.protein;
    total.carbs += entry.carbs;
    total.fat += entry.fat;
    if (entry.fiber !== undefined) total.fiber = (total.fiber ?? 0) + entry.fiber;
  }
  return scale(total, 1);
}

export const recipeTotal = (recipe: Pick<Recipe, 'items'>) =>
  sum(recipe.items.map((item) => amountOf(item.food, item.grams)));

export const recipePortion = (recipe: Pick<Recipe, 'items' | 'portions'>, portions = 1) =>
  scale(recipeTotal(recipe), portions / (recipe.portions || 1));

/** The meal that is likely being eaten now. */
export function slotAt(hour: number): MealSlot {
  if (hour >= 4 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 18 && hour < 23) return 'dinner';
  return 'snack';
}

/**
 * What the person eats, for the list that opens before anything is typed. Foods from the same meal
 * and foods eaten lately come first; each one is the entry written last, with its amount.
 */
export function habits(diary: readonly DiaryEntry[], slot: MealSlot, now: number): DiaryEntry[] {
  const found = new Map<string, { entry: DiaryEntry; points: number }>();
  for (const entry of diary) {
    const key = entry.recipeId ?? entry.foodId ?? `name:${entry.name}`;
    const age = Math.max(0, now - entry.at) / 86_400_000;
    const points = (entry.slot === slot ? 2 : 1) * 0.5 ** (age / 14);
    const known = found.get(key);
    if (!known) found.set(key, { entry, points });
    else {
      known.points += points;
      if (entry.at > known.entry.at) known.entry = entry;
    }
  }
  return [...found.values()].sort((a, b) => b.points - a.points).map((habit) => habit.entry);
}
