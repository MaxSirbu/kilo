import {
  formatClock,
  formatNumber,
  formatShort,
  formatWeight,
  formatWhole,
  toUnits,
  type Units,
} from '../core/format.ts';
import { say, texts } from '../core/language.ts';
import type { RecordKind } from '../core/lifting.ts';
import type { MealSlot, Nutrients, SetEntry, SetKind, Tracking } from '../core/types.ts';

export const KINDS: Record<SetKind, string> = texts({
  normal: ['Normal set', 'Serie normală'],
  warmup: ['Warm-up', 'Încălzire'],
  drop: ['Drop set', 'Drop set'],
  failure: ['To failure', 'Până la epuizare'],
});

export const RECORD_NAMES: Record<RecordKind, string> = texts({
  max: ['Estimated 1RM', '1RM estimat'],
  weight: ['Heaviest weight', 'Greutate maximă'],
  volume: ['Volume in a set', 'Volum pe serie'],
  reps: ['Most reps', 'Repetări maxime'],
  time: ['Longest time', 'Cel mai lung timp'],
  distance: ['Longest distance', 'Cea mai mare distanță'],
  assist: ['Least assistance', 'Cel mai mic ajutor'],
});

/** The short names, for the marks next to a set. */
export const RECORD_SHORT: Record<RecordKind, string> = texts({
  max: ['1RM', '1RM'],
  weight: ['Weight', 'Greutate'],
  volume: ['Volume', 'Volum'],
  reps: ['Reps', 'Repetări'],
  time: ['Time', 'Timp'],
  distance: ['Distance', 'Distanță'],
  assist: ['Assistance', 'Ajutor'],
});

export const SLOTS: Record<MealSlot, string> = texts({
  breakfast: ['Breakfast', 'Mic dejun'],
  lunch: ['Lunch', 'Prânz'],
  dinner: ['Dinner', 'Cină'],
  snack: ['Snacks', 'Gustări'],
});
export const SLOT_ORDER: readonly MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const repsText = (reps: number) => say(`${reps} ${reps === 1 ? 'rep' : 'reps'}`, `${reps} rep.`);

/** The macronutrients of a target in one line. */
export const macrosText = ({ protein, carbs, fat }: Nutrients) => {
  const [p, c, f] = [protein, carbs, fat].map(formatWhole);
  return say(
    `${p} g protein, ${c} g carbs, ${f} g fat`,
    `${p} g proteine, ${c} g carbohidrați, ${f} g grăsimi`,
  );
};

/** A set in a few characters: "80 kg × 5". */
export function setText(set: Partial<SetEntry>, tracking: Tracking, units: Units): string {
  const kg = set.kg === undefined ? '' : formatWeight(set.kg, units);
  const reps = set.reps ?? 0;
  if (tracking === 'weight') return `${kg || '–'} × ${reps}`;
  if (tracking === 'weighted') return set.kg ? `+${kg} × ${reps}` : repsText(reps);
  if (tracking === 'assisted') return set.kg ? `−${kg} × ${reps}` : repsText(reps);
  if (tracking === 'reps') return repsText(reps);
  if (tracking === 'duration') return formatClock(set.sec ?? 0);
  return [set.km && `${formatNumber(set.km)} km`, set.sec && formatClock(set.sec)]
    .filter(Boolean)
    .join(' · ');
}

/** The same without the unit, for the narrow column of last time. */
export function setShort(set: Partial<SetEntry>, tracking: Tracking, units: Units): string {
  const kg = set.kg === undefined ? '–' : formatNumber(toUnits(set.kg, units));
  if (tracking === 'weight') return `${kg} × ${set.reps ?? 0}`;
  if (tracking === 'weighted') return `+${kg} × ${set.reps ?? 0}`;
  if (tracking === 'assisted') return `−${kg} × ${set.reps ?? 0}`;
  return setText(set, tracking, units);
}

export function recordText(kind: RecordKind, value: number, units: Units): string {
  if (kind === 'reps') return repsText(value);
  if (kind === 'time') return formatClock(value);
  if (kind === 'distance') return `${formatNumber(value)} km`;
  if (kind === 'assist') return `−${formatWeight(-value, units)}`;
  return `${formatShort(toUnits(value, units))} ${units}`;
}
