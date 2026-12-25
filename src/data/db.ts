import { type IDBPDatabase, openDB } from 'idb';

export const TABLES = [
  'workouts',
  'templates',
  'exercises',
  'exerciseSettings',
  'diary',
  'foods',
  'recipes',
  'measurements',
] as const;
export type Table = (typeof TABLES)[number];

let connection: Promise<IDBPDatabase> | undefined;

/** Everything is on the phone. "single" keeps the settings and the workout in progress. */
export function database(): Promise<IDBPDatabase> {
  connection ??= openDB('kilo', 1, {
    upgrade(db) {
      for (const table of TABLES) db.createObjectStore(table, { keyPath: 'id' });
      db.createObjectStore('single');
    },
  });
  return connection;
}

type Failure = (error: unknown) => void;
let onFailure: Failure = (error) => console.error(error);

/** Told when something could not be written, for example because the phone is full. */
export function whenWritingFails(tell: Failure) {
  onFailure = tell;
}

// Writes go one after another, so an older value never lands on top of a newer one.
let queue: Promise<unknown> = Promise.resolve();

export function write(work: (db: IDBPDatabase) => Promise<unknown>): Promise<void> {
  const run = queue.then(async () => work(await database()));
  queue = run.catch(onFailure);
  return queue.then(() => {});
}
