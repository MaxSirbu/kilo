import { useSyncExternalStore } from 'react';
import { fiberFor } from '../core/energy.ts';
import { setLanguage } from '../core/language.ts';
import type {
  ActiveWorkout,
  DiaryEntry,
  Exercise,
  ExerciseSettings,
  Food,
  Measurement,
  Product,
  Recipe,
  Settings,
  Template,
  Workout,
} from '../core/types.ts';
import { database, type Table, write } from './db.ts';
import { listedFood } from './foods.ts';

/** A value that components can follow. */
export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const get = () => value;
  return {
    get,
    subscribe,
    set(next: T) {
      if (Object.is(value, next)) return;
      value = next;
      for (const listener of listeners) listener();
    },
    use: () => useSyncExternalStore(subscribe, get),
  };
}

/** A table that is kept whole in memory. One person's years of workouts are a few megabytes. */
function table<T extends { id: string }>(name: Table, order?: (a: T, b: T) => number) {
  const store = createStore<readonly T[]>([]);
  const sorted = (list: T[]) => (order ? list.sort(order) : list);
  return {
    name,
    get: store.get,
    use: store.use,
    subscribe: store.subscribe,
    find: (id: string | undefined) => store.get().find((entry) => entry.id === id),
    fill: (list: T[]) => store.set(sorted([...list])),
    put(...entries: T[]) {
      const ids = new Set(entries.map((entry) => entry.id));
      store.set(sorted([...store.get().filter((entry) => !ids.has(entry.id)), ...entries]));
      return write(async (db) => {
        const change = db.transaction(name, 'readwrite');
        for (const entry of entries) change.store.put(entry);
        await change.done;
      });
    },
    remove(...ids: string[]) {
      const gone = new Set(ids);
      store.set(store.get().filter((entry) => !gone.has(entry.id)));
      return write(async (db) => {
        const change = db.transaction(name, 'readwrite');
        for (const id of ids) change.store.delete(id);
        await change.done;
      });
    },
  };
}

/** One value that is saved at every change. */
function single<T>(name: string, initial: T) {
  const store = createStore<T>(initial);
  return {
    ...store,
    fill: store.set,
    set(value: T) {
      store.set(value);
      return write((db) =>
        value === null ? db.delete('single', name) : db.put('single', value, name),
      );
    },
  };
}

export const DEFAULTS: Settings = {
  target: { kcal: 2200, protein: 130, carbs: 266, fat: 68, fiber: 31 },
  targetByHand: false,
  units: 'kg',
  language: 'en',
  theme: 'system',
  rest: 120,
  plates: [25, 20, 15, 10, 5, 2.5, 1.25],
  bar: 20,
  sound: true,
  weeklyGoal: 3,
  welcomed: false,
};

export const workouts = table<Workout>('workouts', (a, b) => a.start - b.start);
export const templates = table<Template>('templates', (a, b) => a.order - b.order);
export const exercises = table<Exercise>('exercises');
export const exerciseSettings = table<ExerciseSettings>('exerciseSettings');
export const diary = table<DiaryEntry>('diary', (a, b) => a.at - b.at);
export const foods = table<Food>('foods');
export const recipes = table<Recipe>('recipes', (a, b) => a.name.localeCompare(b.name, 'ro'));
export const measurements = table<Measurement>('measurements', (a, b) =>
  a.day < b.day ? -1 : a.day > b.day ? 1 : 0,
);
/** The products somebody looked at, the newest first. */
export const scans = table<Product>('scans', (a, b) => b.at - a.at);
export const settings = single<Settings>('settings', DEFAULTS);
settings.subscribe(() => setLanguage(settings.get().language));
export const active = single<ActiveWorkout | null>('active', null);

export const ALL = {
  workouts,
  templates,
  exercises,
  exerciseSettings,
  diary,
  foods,
  recipes,
  measurements,
  scans,
};

/** Rows from before fiber was counted get it from the list of foods, where the food is there. */
function addFiber() {
  const per100 = (id: string | undefined) => listedFood(id)?.per100.fiber;
  diary.fill(
    diary.get().map((entry) => {
      const fiber = per100(entry.foodId);
      if (entry.fiber !== undefined || fiber === undefined || !entry.grams) return entry;
      return { ...entry, fiber: Math.round((fiber * entry.grams) / 10) / 10 };
    }),
  );
  recipes.fill(
    recipes.get().map((recipe) => ({
      ...recipe,
      items: recipe.items.map((item) => {
        const fiber = item.food.per100.fiber ?? per100(item.food.id);
        if (fiber === undefined) return item;
        return { ...item, food: { ...item.food, per100: { ...item.food.per100, fiber } } };
      }),
    })),
  );
  const now = settings.get();
  if (now.target.fiber === undefined) {
    settings.fill({ ...now, target: { ...now.target, fiber: fiberFor(now.target.kcal) } });
  }
}

export async function load(): Promise<void> {
  const db = await database();
  await Promise.all([
    ...Object.values(ALL).map(async (one) => one.fill((await db.getAll(one.name)) as never)),
    db.get('single', 'settings').then((saved) => settings.fill({ ...DEFAULTS, ...saved })),
    db.get('single', 'active').then((saved) => active.fill(saved ?? null)),
  ]);
  addFiber();
}

export const changeSettings = (change: Partial<Settings>) =>
  settings.set({ ...settings.get(), ...change });
