/**
 * How good a packaged product is, from 0 to 100, out of public data:
 * 60 points for the nutrition values, 30 for the additives and 10 for an organic label.
 * The nutrition part follows the points of Nutri-Score, as they are since 2023.
 */

/** Per 100 g or 100 ml. What the label does not say is missing. */
export interface Facts {
  kcal?: number;
  fat?: number;
  saturated?: number;
  carbs?: number;
  sugars?: number;
  fiber?: number;
  protein?: number;
  salt?: number;
}

/** Nutri-Score counts drinks and fats in their own way. */
export type Kind = 'food' | 'drink' | 'fat' | 'water';
export type Risk = 'none' | 'some' | 'high';
export type Grade = 'excellent' | 'good' | 'poor' | 'bad';
export type Level = 'low' | 'medium' | 'high';

export interface Score {
  value: number;
  grade: Grade;
  nutrition: number;
  /** Missing when nobody wrote the ingredients down, so the additives are not known. */
  additives?: number;
  organic: number;
  /** An additive of high risk keeps the whole below 50. */
  capped: boolean;
}

const over = (value: number, limits: readonly number[]) =>
  limits.filter((limit) => value > limit).length;
const steps = (from: number, step: number, many: number) =>
  Array.from({ length: many }, (_, at) => from + at * step);

const ENERGY = steps(335, 335, 10);
const SATURATED = steps(1, 1, 10);
const SALT = steps(0.2, 0.2, 20).map((limit) => Math.round(limit * 10) / 10);
const SUGARS = [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51];
const PROTEIN = [2.4, 4.8, 7.2, 9.6, 12, 14, 17];
const FIBER = [3, 4.1, 5.2, 6.3, 7.4];

/**
 * The points of Nutri-Score for solid food, for products where Open Food Facts has not counted them.
 * Fruit and vegetables are not known here, so the result is at worst a little too strict.
 */
export function pointsOf(facts: Facts): number | undefined {
  const { kcal, sugars, saturated, salt, protein = 0, fiber = 0 } = facts;
  if (kcal === undefined || sugars === undefined || saturated === undefined || salt === undefined) {
    return undefined;
  }
  const bad =
    over(kcal * 4.184, ENERGY) +
    over(sugars, SUGARS) +
    over(saturated, SATURATED) +
    over(salt, SALT);
  // Protein does not make up for a lot of sugar, salt or fat.
  return bad - over(fiber, FIBER) - (bad < 11 ? over(protein, PROTEIN) : 0);
}

/** Where the letters A to E of Nutri-Score end, and how much of the 60 each end is worth. */
const WORTH = [60, 50, 40, 20, 8, 0];
const ENDS: Record<Exclude<Kind, 'water'>, readonly number[]> = {
  food: [-10, 0, 2, 10, 18, 30],
  drink: [-4, 0, 2, 6, 9, 20],
  fat: [-12, -6, 2, 10, 18, 30],
};

/** Between two ends the points go down evenly, so one gram does not change the whole answer. */
function nutritionOf(points: number, kind: Kind): number {
  if (kind === 'water') return 60;
  const ends = ENDS[kind];
  if (points <= (ends[0] ?? 0)) return 60;
  for (let at = 1; at < ends.length; at++) {
    const from = ends[at - 1] ?? 0;
    const to = ends[at] ?? 0;
    if (points > to) continue;
    const [high = 0, low = 0] = WORTH.slice(at - 1);
    return Math.round(high - ((points - from) / (to - from)) * (high - low));
  }
  return 0;
}

export const gradeOf = (value: number): Grade =>
  value >= 75 ? 'excellent' : value >= 50 ? 'good' : value >= 25 ? 'poor' : 'bad';

/** Nothing when the nutrition values are not known: additives alone do not make a score. */
export function scoreOf({
  points,
  kind,
  risks,
  organic,
}: {
  points?: number;
  kind: Kind;
  /** One for each additive. Missing when the ingredients are not known. */
  risks?: readonly Risk[];
  organic: boolean;
}): Score | undefined {
  if (points === undefined && kind !== 'water') return undefined;
  const nutrition = nutritionOf(points ?? 0, kind);
  const label = organic ? 10 : 0;
  if (!risks) {
    // The truth is somewhere between no additives and the worst of them.
    const value = nutrition + 15 + label;
    return { value, grade: gradeOf(value), nutrition, organic: label, capped: false };
  }
  const high = risks.includes('high');
  const some = risks.filter((risk) => risk === 'some').length;
  const additives = high ? 0 : Math.max(0, 30 - some * 10);
  const total = nutrition + additives + label;
  const value = high ? Math.min(49, total) : total;
  return {
    value,
    grade: gradeOf(value),
    nutrition,
    additives,
    organic: label,
    capped: value < total,
  };
}

/** The limits of the British labels on the front of the pack: up to the first is low, over the second high. */
const LIMITS = {
  food: { fat: [3, 17.5], saturated: [1.5, 5], sugars: [5, 22.5], salt: [0.3, 1.5] },
  drink: { fat: [1.5, 8.75], saturated: [0.75, 2.5], sugars: [2.5, 11.25], salt: [0.3, 0.75] },
} as const;

/** Fiber and protein follow what the European Union lets a label call "source of" and "high". */
export function levelOf(key: keyof Facts, facts: Facts, drink: boolean): Level | undefined {
  const value = facts[key];
  if (value === undefined || key === 'kcal' || key === 'carbs') return undefined;
  if (key === 'fiber') return value >= 6 ? 'high' : value >= 3 ? 'medium' : 'low';
  if (key === 'protein') {
    if (!facts.kcal) return undefined;
    const part = (value * 4) / facts.kcal;
    return part >= 0.2 ? 'high' : part >= 0.12 ? 'medium' : 'low';
  }
  const [low, high] = LIMITS[drink ? 'drink' : 'food'][key];
  return value <= low ? 'low' : value <= high ? 'medium' : 'high';
}
