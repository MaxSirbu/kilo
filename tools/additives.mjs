// Writes src/data/additive-names.ts from the list of additives of Open Food Facts (ODbL).
// Run with: node tools/additives.mjs
import { writeFileSync } from 'node:fs';

const SOURCE = 'https://static.openfoodfacts.org/data/taxonomies/additives.json';
const answer = await fetch(SOURCE);
if (!answer.ok) throw new Error(`${SOURCE} answers ${answer.status}`);
const list = await answer.json();

const clean = (name = '') =>
  name
    .replace(/^E\d+\w* - /i, '')
    .replace(/['`]/g, '’')
    .trim();
const capital = (name) => name.charAt(0).toLocaleUpperCase('ro') + name.slice(1);

const rows = Object.entries(list)
  // E322i is a kind of E322 and says nothing more to somebody in a shop.
  .filter(
    ([id, one]) =>
      /^en:e\d+[a-h]?$/.test(id) && clean(one.name.en) && !/food additive$/i.test(one.name.en),
  )
  .map(([id, one]) => {
    const en = capital(clean(one.name.en));
    const ro = capital(clean(one.name.ro));
    const jobs = (one.additives_classes?.en ?? '')
      .split(',')
      .map((job) => job.trim().replace('en:', ''));
    // Most of them do several things; as an emulsifier they are known best.
    const job = jobs.find((name) => name === 'emulsifier') ?? jobs[0];
    return [id.slice(3), en, ro === en ? '' : ro, job];
  })
  .sort(
    ([a], [b]) =>
      Number.parseInt(a.slice(1), 10) - Number.parseInt(b.slice(1), 10) || (a < b ? -1 : 1),
  );

writeFileSync(
  'src/data/additive-names.ts',
  `// Written by tools/additives.mjs from Open Food Facts, Open Database License (ODbL).
// Number, English name, Romanian name when it is another one, what it does in the food.
export const ADDITIVE_NAMES = \`
${rows.map((row) => row.join('|')).join('\n')}
\`;
`,
);
console.log(
  `${rows.length} additives, ${rows.filter((row) => !row[2]).length} without another Romanian name`,
);
console.log([...new Set(rows.map((row) => row[3]))].join(' '));
