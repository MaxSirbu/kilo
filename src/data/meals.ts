import { addDays, dateOf, dayOf } from '../core/dates.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { amountOf, recipePortion, scale } from '../core/nutrition.ts';
import type { DiaryEntry, Food, MealSlot, Nutrients, Recipe } from '../core/types.ts';
import { listedFood } from './foods.ts';
import { diary, foods, recipes } from './store.ts';

export interface Place {
  day: string;
  slot: MealSlot;
}

const HOUR: Record<MealSlot, number> = { breakfast: 8, lunch: 13, snack: 16, dinner: 19, day: 12 };

/** The moment of an entry. In another day it is the usual hour of the meal. */
function momentOf({ day, slot }: Place, now = Date.now()): number {
  if (day === dayOf(now)) return now;
  const later = diary.get().filter((entry) => entry.day === day && entry.slot === slot).length;
  return dateOf(day).setHours(HOUR[slot], 0, 0, later);
}

const base = (place: Place) => ({ id: newId(), ...place, at: momentOf(place) });

export const foodOf = (id: string | undefined): Food | undefined =>
  id === undefined ? undefined : (foods.find(id) ?? listedFood(id));

/** Foods of the built-in list follow the language of the app, also in days written before. */
export const entryName = (entry: DiaryEntry) =>
  listedFood(entry.foodId)?.name ?? (entry.name || say('Quick add', 'Adăugare rapidă'));

export function eat(food: Food, grams: number, place: Place): DiaryEntry {
  // A product found online is kept, so next time it works without internet.
  if (food.source === 'off') foods.put(food);
  const entry: DiaryEntry = {
    ...base(place),
    name: food.brand ? `${food.name}, ${food.brand}` : food.name,
    grams,
    unit: food.unit,
    foodId: food.id,
    ...amountOf(food, grams),
  };
  diary.put(entry);
  return entry;
}

export function eatRecipe(recipe: Recipe, portions: number, place: Place): DiaryEntry {
  const entry: DiaryEntry = {
    ...base(place),
    name: recipe.name,
    recipeId: recipe.id,
    portions,
    ...recipePortion(recipe, portions),
  };
  diary.put(entry);
  return entry;
}

export function eatNumbers(name: string, values: Nutrients, place: Place): DiaryEntry {
  const entry: DiaryEntry = { ...base(place), name, ...values };
  diary.put(entry);
  return entry;
}

/** The same thing again, with the same amount. */
export function eatAgain(old: DiaryEntry, place: Place): DiaryEntry {
  const entry: DiaryEntry = { ...old, ...base(place) };
  diary.put(entry);
  return entry;
}

export const mealOf = (list: readonly DiaryEntry[], { day, slot }: Place) =>
  list.filter((entry) => entry.day === day && entry.slot === slot);

export function copyFromDayBefore(place: Place): DiaryEntry[] {
  const before = mealOf(diary.get(), { ...place, day: addDays(place.day, -1) });
  const at = momentOf(place);
  const copies = before.map((entry, order) => ({
    ...entry,
    id: newId(),
    ...place,
    at: at + order,
  }));
  diary.put(...copies);
  return copies;
}

/** A meal becomes a recipe of one portion. Things without a known food are kept as numbers. */
export function saveAsRecipe(name: string, entries: readonly DiaryEntry[]): Recipe {
  const items = entries.flatMap((entry): Recipe['items'] => {
    const food = foodOf(entry.foodId);
    if (food && entry.grams) return [{ food, grams: entry.grams }];
    const known = recipes.find(entry.recipeId);
    if (known && entry.portions) {
      const part = entry.portions / known.portions;
      return known.items.map((item) => ({ food: item.food, grams: item.grams * part }));
    }
    return [
      {
        food: {
          id: newId(),
          name: entryName(entry),
          unit: 'g',
          per100: scale(entry, 1),
          portions: [],
          source: 'own',
        },
        grams: 100,
      },
    ];
  });
  const recipe: Recipe = { id: newId(), name, portions: 1, items };
  recipes.put(recipe);
  return recipe;
}
