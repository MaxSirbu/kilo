import {
  formatClock,
  formatNumber,
  formatShort,
  formatWeight,
  toUnits,
  type Units,
} from '../core/format.ts';
import type { RecordKind } from '../core/lifting.ts';
import type { MealSlot, SetEntry, SetKind, Tracking } from '../core/types.ts';

export const KINDS: Record<SetKind, string> = {
  normal: 'Serie normală',
  warmup: 'Încălzire',
  drop: 'Drop set',
  failure: 'Până la epuizare',
};

export const RECORD_NAMES: Record<RecordKind, string> = {
  max: '1RM estimat',
  weight: 'Greutate maximă',
  volume: 'Volum pe serie',
  reps: 'Repetări maxime',
  time: 'Cel mai lung timp',
  distance: 'Cea mai mare distanță',
  assist: 'Cel mai mic ajutor',
};

/** The short names, for the marks next to a set. */
export const RECORD_SHORT: Record<RecordKind, string> = {
  max: '1RM',
  weight: 'Greutate',
  volume: 'Volum',
  reps: 'Repetări',
  time: 'Timp',
  distance: 'Distanță',
  assist: 'Ajutor',
};

export const SLOTS: Record<MealSlot, string> = {
  breakfast: 'Mic dejun',
  lunch: 'Prânz',
  dinner: 'Cină',
  snack: 'Gustări',
};
export const SLOT_ORDER: readonly MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

/** A set in a few characters: "80 kg × 5". */
export function setText(set: Partial<SetEntry>, tracking: Tracking, units: Units): string {
  const kg = set.kg === undefined ? '' : formatWeight(set.kg, units);
  const reps = set.reps ?? 0;
  if (tracking === 'weight') return `${kg || '–'} × ${reps}`;
  if (tracking === 'weighted') return set.kg ? `+${kg} × ${reps}` : `${reps} rep.`;
  if (tracking === 'assisted') return set.kg ? `−${kg} × ${reps}` : `${reps} rep.`;
  if (tracking === 'reps') return `${reps} rep.`;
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
  if (kind === 'reps') return `${value} rep.`;
  if (kind === 'time') return formatClock(value);
  if (kind === 'distance') return `${formatNumber(value)} km`;
  if (kind === 'assist') return `−${formatWeight(-value, units)}`;
  return `${formatShort(toUnits(value, units))} ${units}`;
}
