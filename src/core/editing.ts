import { newId } from './id.ts';
import { lastTime } from './lifting.ts';
import type { SetEntry, SetKind, Template, Workout, WorkoutItem } from './types.ts';

/** Changes of a list of exercises. Each one returns a new list and leaves the old one as it was. */

export type Items = readonly WorkoutItem[];

export const emptySet = (kind: SetKind = 'normal'): SetEntry => ({ id: newId(), kind });

/** A new exercise begins with as many sets as last time, or with three. */
export function newItem(
  exerciseId: string,
  history: readonly Workout[],
  rest: number,
): WorkoutItem {
  const last = lastTime(history, exerciseId)?.item;
  const kinds: SetKind[] = last?.sets.map((set) => set.kind) ?? ['normal', 'normal', 'normal'];
  return { id: newId(), exerciseId, rest, sets: kinds.map(emptySet) };
}

/** The same exercises with nothing ticked, for a workout that starts now. */
export const copyItems = (items: Items): WorkoutItem[] =>
  items.map((item) => ({
    ...item,
    id: newId(),
    sets: item.sets.map(({ done: _done, rpe: _rpe, ...set }) => ({ ...set, id: newId() })),
  }));

export const changeItem = (items: Items, id: string, change: Partial<WorkoutItem>) =>
  items.map((item) => (item.id === id ? { ...item, ...change } : item));

export const changeSet = (items: Items, itemId: string, setId: string, change: Partial<SetEntry>) =>
  items.map((item) =>
    item.id === itemId
      ? { ...item, sets: item.sets.map((set) => (set.id === setId ? { ...set, ...change } : set)) }
      : item,
  );

/** A new set repeats the one before it, because most of the time it is the same. */
export const addSet = (items: Items, itemId: string) =>
  items.map((item) => {
    if (item.id !== itemId) return item;
    const last = item.sets.at(-1);
    const set = emptySet();
    if (last && last.kind !== 'warmup') {
      Object.assign(set, { kg: last.kg, reps: last.reps, sec: last.sec, km: last.km });
    }
    return { ...item, sets: [...item.sets, set] };
  });

export const removeSet = (items: Items, itemId: string, setId: string) =>
  items.map((item) =>
    item.id === itemId ? { ...item, sets: item.sets.filter((set) => set.id !== setId) } : item,
  );

/** Removes an exercise, and the superset too when only one exercise is left in it. */
export function removeItem(items: Items, id: string): WorkoutItem[] {
  return tidySupersets(items.filter((item) => item.id !== id));
}

export function moveItem(items: Items, from: number, to: number): WorkoutItem[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved) next.splice(to, 0, moved);
  return next;
}

export function tidySupersets(items: Items): WorkoutItem[] {
  return items.map((item) => {
    if (item.superset === undefined) return item;
    if (items.filter((other) => other.superset === item.superset).length > 1) return item;
    const { superset: _superset, ...alone } = item;
    return alone;
  });
}

/** Puts exercises in one superset and brings them next to each other, after the first of them. */
export function joinSuperset(items: Items, ids: readonly string[]): WorkoutItem[] {
  const chosen = new Set(ids);
  const number = Math.max(0, ...items.map((item) => item.superset ?? 0)) + 1;
  const group = items
    .filter((item) => chosen.has(item.id))
    .map((item) => ({ ...item, superset: number }));
  if (group.length < 2) return [...items];
  const at = items.findIndex((item) => chosen.has(item.id));
  const rest = items.filter((item) => !chosen.has(item.id));
  return tidySupersets([...rest.slice(0, at), ...group, ...rest.slice(at)]);
}

export function leaveSuperset(items: Items, id: string): WorkoutItem[] {
  return tidySupersets(
    items.map((item) => {
      if (item.id !== id) return item;
      const { superset: _superset, ...alone } = item;
      return alone;
    }),
  );
}

const MAX_WARMUP_REST = 60;

/** Seconds of rest after a set. Inside a superset it comes only after the last exercise. */
export function restAfter(items: Items, itemId: string, setId: string): number {
  const at = items.findIndex((item) => item.id === itemId);
  const item = items[at];
  if (!item) return 0;
  const place = item.sets.findIndex((set) => set.id === setId);
  const set = item.sets[place];
  if (!set) return 0;
  if (item.superset !== undefined) {
    const later = items
      .slice(at + 1)
      .filter((other) => other.superset === item.superset)
      .some((other) => other.sets[place] && !other.sets[place].done);
    if (later) return 0;
  }
  return set.kind === 'warmup' ? Math.min(item.rest, MAX_WARMUP_REST) : item.rest;
}

/** What is kept when a workout ends: only what was done. */
export const doneItems = (items: Items): WorkoutItem[] =>
  tidySupersets(
    items
      .map((item) => ({ ...item, sets: item.sets.filter((set) => set.done) }))
      .filter((item) => item.sets.length > 0),
  );

const shape = (items: Items) =>
  items
    .map((item) => `${item.exerciseId}:${item.sets.map((set) => set.kind[0]).join('')}`)
    .join('|');

/** True when exercises or sets were added, removed or moved, not only other weights. */
export const shapeChanged = (template: Pick<Template, 'items'>, items: Items) =>
  shape(template.items) !== shape(items);

/** Writes the weights of a workout into its template, so the next one begins from them. */
export function updateValues(template: Template, items: Items): Template {
  const next = template.items.map((item) => {
    const done = items.find((other) => other.exerciseId === item.exerciseId);
    if (!done) return item;
    return {
      ...item,
      sets: item.sets.map((set, at) => {
        const same = done.sets[at];
        if (!same || same.kind !== set.kind) return set;
        return { ...set, kg: same.kg, reps: same.reps, sec: same.sec, km: same.km };
      }),
    };
  });
  return { ...template, items: next };
}
