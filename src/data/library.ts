import { say } from '../core/language.ts';
import { countRecords, type Records, recordsOf } from '../core/lifting.ts';
import type { Exercise, Tracking } from '../core/types.ts';
import { CATALOG } from './exercises.ts';
import { createStore, exerciseSettings, exercises, settings, workouts } from './store.ts';

const catalog = new Map(CATALOG.map((exercise) => [exercise.id, exercise]));

/** An exercise that is no longer known still shows its workouts. */
const unknown = (id: string): Exercise => ({
  id,
  name: say('Deleted exercise', 'Exercițiu șters'),
  muscle: 'full',
  also: [],
  equipment: 'other',
  tracking: 'weight',
  steps: [],
  words: '',
});

export const exerciseOf = (id: string): Exercise =>
  exercises.find(id) ?? catalog.get(id) ?? unknown(id);
export const trackingOf = (id: string): Tracking => exerciseOf(id).tracking;

export const allExercises = createStore<readonly Exercise[]>(CATALOG);
exercises.subscribe(() => {
  const own = exercises.get();
  const ids = new Set(own.map((exercise) => exercise.id));
  allExercises.set(
    [...CATALOG.filter((exercise) => !ids.has(exercise.id)), ...own].sort((a, b) =>
      a.name.localeCompare(b.name, 'en'),
    ),
  );
});

export const restOf = (id: string) => exerciseSettings.find(id)?.rest ?? settings.get().rest;
export const noteOf = (id: string) => exerciseSettings.find(id)?.note;

// Counted again only when the list of workouts or an exercise has changed.
let recordsFor: readonly unknown[] = [];
let recordsFound: ReturnType<typeof countRecords> = new Map();
export function workoutRecords() {
  const now = [workouts.get(), exercises.get()];
  if (now.some((value, at) => value !== recordsFor[at])) {
    recordsFor = now;
    recordsFound = countRecords(workouts.get(), trackingOf);
  }
  return recordsFound;
}

export const recordsFrom = (id: string): Records => recordsOf(workouts.get(), id, trackingOf(id));
