// Brings the pictures of the exercises from RepDB into public/pictures.
// Run with: npm run pictures
// They are free to use inside an app, with a visible credit, but not to publish again as a set, so
// they are not kept in this repository. Licence:
// https://github.com/sergei-argutin/exercise-dataset/blob/main/LICENSE-DATA.md
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { PICTURES, picturesOf } from '../src/data/pictures.ts';

const FROM = 'https://raw.githubusercontent.com/sergei-argutin/exercise-dataset/main/images/flat';
const TO = 'public';

mkdirSync(`${TO}/pictures`, { recursive: true });
const paths = [...new Set([...PICTURES.keys()].flatMap(picturesOf))];
const missing = paths.filter((path) => !existsSync(TO + path));
const failed = [];

async function bring(path) {
  const response = await fetch(FROM + path.replace('/pictures', ''));
  if (!response.ok) return failed.push(`${path}: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Every WebP file has this word at the same place.
  if (new TextDecoder().decode(bytes.subarray(8, 12)) !== 'WEBP') {
    return failed.push(`${path}: not a picture`);
  }
  writeFileSync(TO + path, bytes);
}

const queue = [...missing];
await Promise.all(
  Array.from({ length: 12 }, async () => {
    for (let path = queue.pop(); path; path = queue.pop()) await bring(path);
  }),
);

console.log(`${paths.length} pictures, ${missing.length - failed.length} new`);
if (failed.length) {
  console.error(failed.join('\n'));
  process.exitCode = 1;
}
