// Draws every size of the icon from one shape: a K made of the plates on a bar.
// Run with: npm run logo. The Android icon has the same shape, in res/drawable/ic_mark.xml.
import { mkdirSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const BLUE = '#1269c0';
const mark = `<g fill="#fff"><rect x="18" y="37" width="9" height="26" rx="3"/><rect x="31" y="24" width="13" height="52" rx="4"/></g><path d="M75 30 54 50l21 20" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><title>Kilo</title><rect width="100" height="100" rx="24" fill="${BLUE}"/><g transform="translate(10 10) scale(.8)">${mark}</g></svg>`;

mkdirSync('docs', { recursive: true });
writeFileSync('public/icon.svg', `${svg}\n`);
writeFileSync(
  'docs/icon.png',
  new Resvg(svg, { fitTo: { mode: 'width', value: 256 } }).render().asPng(),
);
