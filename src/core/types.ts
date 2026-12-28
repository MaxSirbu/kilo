import type { Language } from './language.ts';
import type { Facts, Kind } from './score.ts';

/** Everything the app remembers. Weights are always kilograms, distances kilometres, times seconds. */

export type SetKind = 'normal' | 'warmup' | 'drop' | 'failure';

/** What is written down for a set, the same choices as in Strong. */
export type Tracking = 'weight' | 'reps' | 'weighted' | 'assisted' | 'duration' | 'cardio';

export type Muscle =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'full'
  | 'cardio';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'smith'
  | 'kettlebell'
  | 'band'
  | 'bodyweight'
  | 'other';

export interface Exercise {
  id: string;
  name: string;
  muscle: Muscle;
  also: Muscle[];
  equipment: Equipment;
  tracking: Tracking;
  /** Steps in Romanian. Own exercises can have none. */
  steps: string[];
  /** Other words the search understands. */
  words: string;
  custom?: boolean;
}

/** What the person decided about an exercise. */
export interface ExerciseSettings {
  id: string;
  note?: string;
  rest?: number;
}

export interface SetEntry {
  id: string;
  kind: SetKind;
  kg?: number;
  reps?: number;
  sec?: number;
  km?: number;
  rpe?: number;
  done?: boolean;
}

export interface WorkoutItem {
  id: string;
  exerciseId: string;
  sets: SetEntry[];
  note?: string;
  /** Rest after a working set, in seconds. Zero means no timer. */
  rest: number;
  /** Items with the same number are done one after another without rest. */
  superset?: number;
}

export interface Template {
  id: string;
  name: string;
  folder?: string;
  order: number;
  items: WorkoutItem[];
  usedAt?: number;
}

export interface Workout {
  id: string;
  name: string;
  templateId?: string;
  start: number;
  end: number;
  note?: string;
  items: WorkoutItem[];
}

export interface RestTimer {
  itemId: string;
  setId: string;
  from: number;
  until: number;
}

export interface ActiveWorkout extends Omit<Workout, 'end'> {
  rest?: RestTimer;
}

export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Missing when it is not known, as for many packaged products. */
  fiber?: number;
}

export interface Portion {
  name: string;
  grams: number;
}

export interface Food {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  /** Drinks are measured in ml, everything else in grams. */
  unit: 'g' | 'ml';
  per100: Nutrients;
  portions: Portion[];
  source: 'list' | 'own' | 'off';
  words?: string;
}

/** A packaged product somebody looked at, with everything its page shows. The barcode is the id. */
export interface Product {
  id: string;
  at: number;
  name: string;
  brand?: string;
  quantity?: string;
  picture?: string;
  kind: Kind;
  facts: Facts;
  /** The points of Nutri-Score, when they can be counted. */
  points?: number;
  /** Their numbers, like "e250". Missing when the ingredients are not known. */
  additives?: string[];
  /** True when some ingredients could not be read, so there may be more additives. */
  partly?: boolean;
  ingredients?: string;
  allergens: string[];
  organic: boolean;
  /** 4 is ultra-processed. */
  nova?: number;
  /** From the widest to the narrowest. */
  categories: string[];
  /** What goes in the diary. Missing when the calories are not known. */
  food?: Food;
}

/** "day" is for numbers written on the day itself, in no meal. */
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'day';

/** The values are copied here, so a later change of the food leaves past days as they were. */
export interface DiaryEntry extends Nutrients {
  id: string;
  day: string;
  slot: MealSlot;
  name: string;
  /** Missing for calories written by hand and for recipes. */
  grams?: number;
  unit?: 'g' | 'ml';
  /** How many portions of a recipe. */
  portions?: number;
  foodId?: string;
  recipeId?: string;
  at: number;
}

export interface Recipe {
  id: string;
  name: string;
  /** How many portions come out of it. */
  portions: number;
  items: { food: Food; grams: number }[];
}

export type MeasureKind = 'weight' | 'fat' | 'waist' | 'chest' | 'hips' | 'arm' | 'thigh' | 'neck';

export interface Measurement {
  id: string;
  kind: MeasureKind;
  day: string;
  value: number;
}

export type Formula = 'male' | 'female' | 'average';
export type Activity = 'low' | 'light' | 'medium' | 'high';
export type Goal = 'lose' | 'keep' | 'gain';

export interface Profile {
  formula: Formula;
  birthYear: number;
  height: number;
  activity: Activity;
  goal: Goal;
}

export interface Settings {
  profile?: Profile;
  /** The daily target. It is computed from the profile until the person writes another one. */
  target: Nutrients;
  targetByHand: boolean;
  units: 'kg' | 'lb';
  language: Language;
  theme: 'system' | 'light' | 'dark';
  rest: number;
  /** Plates in the gym, in kilograms. */
  plates: number[];
  /** Weight of the bar, in kilograms. */
  bar: number;
  sound: boolean;
  weeklyGoal: number;
  welcomed: boolean;
}
