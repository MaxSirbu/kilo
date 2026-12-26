import {
  changeSet,
  copyItems,
  doneItems,
  type Items,
  newItem,
  restAfter,
  updateValues,
} from '../core/editing.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { addRecord, isFilled, lastTime, previousSet, type RecordKind } from '../core/lifting.ts';
import type { ActiveWorkout, SetEntry, Template, Workout, WorkoutItem } from '../core/types.ts';
import { exerciseOf, recordsFrom, restOf, trackingOf } from './library.ts';
import { active, templates, workouts } from './store.ts';

/** The workout in progress. It is saved at every tap, so closing the app loses nothing. */

function nameNow(now: number): string {
  const hour = new Date(now).getHours();
  if (hour >= 5 && hour < 11) return say('Morning workout', 'Antrenament de dimineață');
  if (hour >= 11 && hour < 17) return say('Midday workout', 'Antrenament de prânz');
  return say('Evening workout', 'Antrenament de seară');
}

export function start(from?: Template | Workout, now = Date.now()): ActiveWorkout {
  const template = from && 'order' in from ? from : undefined;
  const workout: ActiveWorkout = {
    id: newId(),
    name: from?.name ?? nameNow(now),
    start: now,
    items: from ? copyItems(from.items) : [],
    ...(template && { templateId: template.id }),
  };
  active.set(workout);
  return workout;
}

export function change(update: (workout: ActiveWorkout) => ActiveWorkout) {
  const workout = active.get();
  if (workout) active.set(update(workout));
}

export const changeItems = (update: (items: Items) => WorkoutItem[]) =>
  change((workout) => ({ ...workout, items: update(workout.items) }));

export const makeItems = (ids: readonly string[]) =>
  ids.map((id) => newItem(id, workouts.get(), restOf(id)));

/** What a set would be if nothing changed: the numbers shown in grey. */
export function suggestion(item: WorkoutItem, at: number, before?: number): Partial<SetEntry> {
  const last = previousSet(lastTime(workouts.get(), item.exerciseId, before)?.item, item.sets, at);
  if (last) return last;
  // Without a last time, the set above is the best guess.
  const above = item.sets[at - 1];
  return above && item.sets[at]?.kind === above.kind ? above : {};
}

export interface Ticked {
  done: boolean;
  /** False when numbers are missing and nothing could fill them. */
  filled: boolean;
  rest: number;
  records: RecordKind[];
}

/** Ticks a set or takes the tick back. Empty numbers are taken from last time. */
export function tick(itemId: string, setId: string, now = Date.now()): Ticked {
  const nothing: Ticked = { done: false, filled: true, rest: 0, records: [] };
  const workout = active.get();
  const item = workout?.items.find((other) => other.id === itemId);
  const at = item?.sets.findIndex((other) => other.id === setId) ?? -1;
  const set = item?.sets[at];
  if (!workout || !item || !set) return nothing;

  if (set.done) {
    const rest = workout.rest?.setId === setId ? undefined : workout.rest;
    active.set({
      ...workout,
      rest,
      items: changeSet(workout.items, itemId, setId, { done: false }),
    });
    return nothing;
  }

  const tracking = trackingOf(item.exerciseId);
  const guess = suggestion(item, at, workout.start);
  const full: SetEntry = {
    ...set,
    kg: set.kg ?? guess.kg,
    reps: set.reps ?? guess.reps,
    sec: set.sec ?? guess.sec,
    km: set.km ?? guess.km,
    done: true,
  };
  if (!isFilled(full, tracking)) return { ...nothing, filled: false };

  // Records are looked for among older workouts and among the sets ticked before in this one.
  const best = recordsFrom(item.exerciseId);
  for (const other of workout.items) {
    if (other.exerciseId !== item.exerciseId) continue;
    for (const done of other.sets) if (done.id !== setId) addRecord(best, done, tracking, workout);
  }
  const records = addRecord(best, full, tracking, workout);

  const items = changeSet(workout.items, itemId, setId, full);
  const rest = restAfter(items, itemId, setId);
  active.set({
    ...workout,
    items,
    rest: rest ? { itemId, setId, from: now, until: now + rest * 1000 } : undefined,
  });
  return { done: true, filled: true, rest, records };
}

export function moveRest(seconds: number, now = Date.now()) {
  change((workout) => {
    if (!workout.rest) return workout;
    const until = workout.rest.until + seconds * 1000;
    return { ...workout, rest: until <= now ? undefined : { ...workout.rest, until } };
  });
}

export const stopRest = () => change(({ rest: _rest, ...workout }) => workout);

/** The next set to do, for the notification of the rest. */
export function nextSet(workout: ActiveWorkout): string | undefined {
  const group = workout.items.find((item) => item.id === workout.rest?.itemId)?.superset;
  const inGroup = workout.items.filter((item) => group !== undefined && item.superset === group);
  const current = workout.items.filter((item) => item.id === workout.rest?.itemId);
  for (const item of [...(inGroup.length ? inGroup : current), ...workout.items]) {
    const at = item.sets.findIndex((set) => !set.done);
    if (at >= 0) return `${exerciseOf(item.exerciseId).name}, ${say('set', 'seria')} ${at + 1}`;
  }
  return undefined;
}

export const discard = () => active.set(null);

/** Saves the workout. Returns nothing when no set was done. */
export function finish(now = Date.now()): Workout | undefined {
  const current = active.get();
  if (!current) return undefined;
  const { rest: _rest, ...workout } = current;
  const items = doneItems(workout.items);
  if (items.length === 0) return undefined;
  const saved: Workout = { ...workout, items, end: now };
  workouts.put(saved);
  const template = templates.find(workout.templateId);
  if (template) templates.put({ ...updateValues(template, items), usedAt: now });
  active.set(null);
  return saved;
}
