import { say } from './language.ts';
import type { SetEntry, SetKind, Tracking, Workout, WorkoutItem } from './types.ts';

export type Done = Pick<SetEntry, 'kg' | 'reps' | 'sec' | 'km' | 'kind'>;

/** The heaviest single repetition a set suggests (Epley). Long sets say little about it. */
export function oneRepMax(kg: number, reps: number): number {
  if (kg <= 0 || reps <= 0 || reps > 15) return 0;
  return reps === 1 ? kg : kg * (1 + reps / 30);
}

/** Lifted kilograms. Body weight is not counted, because it is not written down for each set. */
export function volumeOf(set: Done, tracking: Tracking): number {
  if (set.kind === 'warmup') return 0;
  if (tracking !== 'weight' && tracking !== 'weighted') return 0;
  return (set.kg ?? 0) * (set.reps ?? 0);
}

export type RecordKind = 'max' | 'weight' | 'volume' | 'reps' | 'time' | 'distance' | 'assist';

export interface PersonalRecord {
  kind: RecordKind;
  value: number;
  set: SetEntry;
  at: number;
  workoutId: string;
}

/** Which records exist for a way of tracking, the most telling first. */
export const RECORDS: Record<Tracking, RecordKind[]> = {
  weight: ['max', 'weight', 'volume', 'reps'],
  weighted: ['weight', 'reps', 'volume'],
  reps: ['reps'],
  assisted: ['assist', 'reps'],
  duration: ['time'],
  cardio: ['distance', 'time'],
};

export function measure(set: Done, kind: RecordKind): number {
  if (kind === 'max') return oneRepMax(set.kg ?? 0, set.reps ?? 0);
  if (kind === 'weight') return set.reps ? (set.kg ?? 0) : 0;
  if (kind === 'volume') return (set.kg ?? 0) * (set.reps ?? 0);
  if (kind === 'reps') return set.reps ?? 0;
  if (kind === 'time') return set.sec ?? 0;
  if (kind === 'distance') return set.km ?? 0;
  // Less help is better, so the record is kept as a negative number.
  return set.reps && set.kg !== undefined ? -set.kg : Number.NEGATIVE_INFINITY;
}

export type Records = Partial<Record<RecordKind, PersonalRecord>>;

/** The best sets of an exercise. Workouts have to come in the order they were done. */
export function recordsOf(
  history: Iterable<Workout>,
  exerciseId: string,
  tracking: Tracking,
): Records {
  const best: Records = {};
  for (const workout of history) {
    for (const item of workout.items) {
      if (item.exerciseId !== exerciseId) continue;
      for (const set of item.sets) addRecord(best, set, tracking, workout);
    }
  }
  return best;
}

/** Puts a set among the records and says which ones it broke. */
export function addRecord(
  best: Records,
  set: SetEntry,
  tracking: Tracking,
  workout: Pick<Workout, 'id' | 'start'>,
): RecordKind[] {
  if (set.kind === 'warmup' || !set.done) return [];
  const broken: RecordKind[] = [];
  for (const kind of RECORDS[tracking]) {
    const value = measure(set, kind);
    if (!Number.isFinite(value) || (kind !== 'assist' && value <= 0)) continue;
    const old = best[kind];
    if (old && value <= old.value + 1e-6) continue;
    // The first time an exercise is done everything would be a record, which says nothing.
    if (old) broken.push(kind);
    best[kind] = { kind, value, set, at: workout.start, workoutId: workout.id };
  }
  return broken;
}

/** How many records each workout broke, for the list of workouts. */
export function countRecords(
  history: Iterable<Workout>,
  trackingOf: (exerciseId: string) => Tracking,
): Map<string, Map<string, RecordKind[]>> {
  const best = new Map<string, Records>();
  const result = new Map<string, Map<string, RecordKind[]>>();
  for (const workout of history) {
    // Inside one workout only the last set that broke a record keeps it.
    const holder = new Map<string, string>();
    const bySet = new Map<string, RecordKind[]>();
    for (const item of workout.items) {
      const tracking = trackingOf(item.exerciseId);
      const records = best.get(item.exerciseId) ?? {};
      best.set(item.exerciseId, records);
      for (const set of item.sets) {
        for (const kind of addRecord(records, set, tracking, workout)) {
          const key = `${item.exerciseId} ${kind}`;
          const before = holder.get(key);
          if (before) {
            const rest = (bySet.get(before) ?? []).filter((other) => other !== kind);
            if (rest.length) bySet.set(before, rest);
            else bySet.delete(before);
          }
          holder.set(key, set.id);
          bySet.set(set.id, [...(bySet.get(set.id) ?? []), kind]);
        }
      }
    }
    if (bySet.size) result.set(workout.id, bySet);
  }
  return result;
}

const isWarmup = (kind: SetKind) => kind === 'warmup';

/** The set done last time in the same place: warm-ups are matched with warm-ups. */
export function previousSet(
  last: WorkoutItem | undefined,
  sets: readonly SetEntry[],
  at: number,
): SetEntry | undefined {
  const set = sets[at];
  if (!last || !set) return undefined;
  const warm = isWarmup(set.kind);
  const place = sets.slice(0, at).filter((other) => isWarmup(other.kind) === warm).length;
  return last.sets.filter((other) => isWarmup(other.kind) === warm)[place];
}

/** The most recent time an exercise was done. */
export function lastTime(
  history: readonly Workout[],
  exerciseId: string,
  before = Number.POSITIVE_INFINITY,
): { item: WorkoutItem; workout: Workout } | undefined {
  for (let index = history.length - 1; index >= 0; index--) {
    const workout = history[index];
    if (!workout || workout.start >= before) continue;
    const item = workout.items.find((other) => other.exerciseId === exerciseId);
    if (item) return { item, workout };
  }
  return undefined;
}

/** What is written in front of a set: its number among the working sets, or a letter. */
export function setMark(sets: readonly SetEntry[], at: number): string {
  const kind = sets[at]?.kind;
  if (kind === 'warmup') return say('W', 'Î');
  if (kind === 'drop') return 'D';
  if (kind === 'failure') return say('F', 'E');
  return String(sets.slice(0, at + 1).filter((set) => !isWarmup(set.kind)).length);
}

/** True when everything needed for the way of tracking is written. */
export function isFilled(set: SetEntry, tracking: Tracking): boolean {
  if (tracking === 'duration') return Boolean(set.sec);
  if (tracking === 'cardio') return Boolean(set.sec || set.km);
  if (tracking === 'reps') return Boolean(set.reps);
  if (tracking === 'weight') return set.kg !== undefined && Boolean(set.reps);
  return Boolean(set.reps);
}

export function workoutVolume(
  items: readonly WorkoutItem[],
  trackingOf: (exerciseId: string) => Tracking,
): number {
  let total = 0;
  for (const item of items) {
    const tracking = trackingOf(item.exerciseId);
    for (const set of item.sets) if (set.done) total += volumeOf(set, tracking);
  }
  return total;
}

/** Plates for one side of the bar, the heaviest first, and what could not be made. */
export function platesFor(
  kg: number,
  bar: number,
  plates: readonly number[],
): { side: number[]; missing: number } {
  // Counted in grams, because 1.25 and 2.5 do not add up exactly as decimals.
  let left = Math.round(((kg - bar) / 2) * 1000);
  const side: number[] = [];
  if (left < 0) return { side, missing: 0 };
  for (const plate of [...plates].sort((a, b) => b - a)) {
    const grams = Math.round(plate * 1000);
    while (grams > 0 && left >= grams) {
      side.push(plate);
      left -= grams;
    }
  }
  return { side, missing: (left * 2) / 1000 };
}

const WARMUP = [
  { part: 0, reps: 10 },
  { part: 0.5, reps: 5 },
  { part: 0.7, reps: 3 },
  { part: 0.85, reps: 2 },
] as const;

/** Lighter sets before a heavy one: the empty bar, then half and up. */
export function warmupFor(kg: number, bar: number, step: number): { kg: number; reps: number }[] {
  const result: { kg: number; reps: number }[] = [];
  for (const { part, reps } of WARMUP) {
    const weight = Math.max(bar, Math.round((kg * part) / step) * step);
    const before = result.at(-1);
    if (weight >= kg || (before && weight <= before.kg)) continue;
    result.push({ kg: weight, reps });
  }
  return result.filter((set) => set.kg > 0);
}
