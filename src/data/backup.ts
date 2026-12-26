import { dayOf } from '../core/dates.ts';
import { formatTime } from '../core/format.ts';
import { languageNow, say } from '../core/language.ts';
import type { Settings } from '../core/types.ts';
import type { NewFile } from '../native/files.ts';
import { database, TABLES } from './db.ts';
import { exerciseOf } from './library.ts';
import { SHAPES } from './shapes.ts';
import { load, settings, workouts } from './store.ts';

const VERSION = 1;

export async function makeBackup(now = Date.now()): Promise<NewFile> {
  const db = await database();
  const data: Record<string, unknown[]> = {};
  for (const table of TABLES) data[table] = await db.getAll(table);
  const file = {
    app: 'kilo',
    version: VERSION,
    savedAt: new Date(now).toISOString(),
    settings: settings.get(),
    data,
  };
  return {
    name: `kilo-${dayOf(now)}.json`,
    type: 'application/json',
    text: JSON.stringify(file),
  };
}

export interface Backup {
  savedAt: string;
  settings: Partial<Settings>;
  data: Partial<Record<(typeof TABLES)[number], { id: string }[]>>;
}

/** Reads a file without changing anything. Throws a message for the person when it is not good. */
export function readBackup(text: string): Backup {
  let file: Partial<Backup> & { app?: string; version?: number };
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error(say('This file is not a Kilo backup.', 'Fișierul nu este o copie Kilo.'));
  }
  if (file?.app !== 'kilo' || !file.data)
    throw new Error(say('This file is not a Kilo backup.', 'Fișierul nu este o copie Kilo.'));
  if ((file.version ?? 0) > VERSION) {
    throw new Error(
      say(
        'This backup was made with a newer version. Update the app first.',
        'Copia a fost făcută cu o versiune mai nouă. Actualizează întâi aplicația.',
      ),
    );
  }
  for (const table of TABLES) {
    const rows = file.data[table] ?? [];
    if (!Array.isArray(rows) || !rows.every(SHAPES[table])) {
      throw new Error(
        say(
          'The backup is incomplete, so nothing was changed.',
          'Copia este incompletă, așa că nu am schimbat nimic.',
        ),
      );
    }
  }
  return { savedAt: file.savedAt ?? '', settings: file.settings ?? {}, data: file.data };
}

/** Replaces everything, in one transaction: either all of it changes or nothing does. */
export async function restoreBackup(backup: Backup): Promise<void> {
  const db = await database();
  const change = db.transaction([...TABLES, 'single'], 'readwrite');
  for (const table of TABLES) {
    const store = change.objectStore(table);
    store.clear();
    for (const row of backup.data[table] ?? []) store.put(row);
  }
  change.objectStore('single').clear();
  // Backups from before there were two languages say nothing about it, so it stays as it is.
  change
    .objectStore('single')
    .put({ language: languageNow(), ...backup.settings, welcomed: true }, 'settings');
  await change.done;
  await load();
}

const cell = (value: string | number | undefined) => {
  const text = String(value ?? '');
  // A name that begins like a formula is not run by the spreadsheet.
  const safe = typeof value === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** One row for each set, for a spreadsheet. */
export function makeCsv(now = Date.now()): NewFile {
  const rows = [
    [
      say('Date', 'Data'),
      say('Workout', 'Antrenament'),
      say('Exercise', 'Exercițiu'),
      say('Set', 'Serie'),
      say('Type', 'Tip'),
      'Kg',
      say('Reps', 'Repetări'),
      say('Seconds', 'Secunde'),
      'Km',
      'RPE',
    ],
    ...workouts
      .get()
      .flatMap((workout) =>
        workout.items.flatMap((item) =>
          item.sets.map((set, at) => [
            `${dayOf(workout.start)} ${formatTime(workout.start)}`,
            workout.name,
            exerciseOf(item.exerciseId).name,
            at + 1,
            set.kind,
            set.kg,
            set.reps,
            set.sec,
            set.km,
            set.rpe,
          ]),
        ),
      ),
  ];
  // The mark at the beginning tells Excel that the file has Romanian letters.
  const text = `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`;
  return {
    name: `kilo-${say('workouts', 'antrenamente')}-${dayOf(now)}.csv`,
    type: 'text/csv',
    text,
  };
}
