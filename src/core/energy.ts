import type { Activity, Formula, Goal, Nutrients, Profile } from './types.ts';

/** Mifflin-St Jeor. "average" is the middle of the two formulas, for whoever prefers not to say. */
const OFFSET: Record<Formula, number> = { male: 5, female: -161, average: -78 };
const FACTOR: Record<Activity, number> = { low: 1.2, light: 1.375, medium: 1.55, high: 1.725 };
const CHANGE: Record<Goal, number> = { lose: 0.82, keep: 1, gain: 1.1 };
/** Grams of protein for a kilogram of body weight. */
const PROTEIN: Record<Goal, number> = { lose: 2, keep: 1.6, gain: 1.8 };
/** Below this a target is not proposed, whatever the formula says. */
const FLOOR: Record<Formula, number> = { male: 1500, female: 1200, average: 1350 };

export function restingEnergy(profile: Profile, kg: number, year: number): number {
  const age = year - profile.birthYear;
  return 10 * kg + 6.25 * profile.height - 5 * age + OFFSET[profile.formula];
}

export function dailyEnergy(profile: Profile, kg: number, year: number): number {
  return restingEnergy(profile, kg, year) * FACTOR[profile.activity];
}

/** At least the 25 g advised for adults in Europe, and more for whoever eats more. */
export const fiberFor = (kcal: number) => Math.max(25, Math.round(kcal * 0.014));

export function proposeTarget(profile: Profile, kg: number, year: number): Nutrients {
  const wanted = dailyEnergy(profile, kg, year) * CHANGE[profile.goal];
  const kcal = Math.round(Math.max(wanted, FLOOR[profile.formula]) / 10) * 10;
  // A heavy person needs less protein for each kilogram, so it never passes a third of the energy.
  const protein = Math.round(Math.min(kg * PROTEIN[profile.goal], (kcal * 0.33) / 4));
  const fat = Math.round((kcal * 0.28) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat, fiber: fiberFor(kcal) };
}

export const energyOf = (value: Omit<Nutrients, 'kcal'>) =>
  value.protein * 4 + value.carbs * 4 + value.fat * 9;

/** On European labels fiber is not part of the carbs and has 2 kcal for each gram. */
export const labelEnergy = (value: Omit<Nutrients, 'kcal'>) =>
  energyOf(value) + (value.fiber ?? 0) * 2;
