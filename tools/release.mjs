// Prepares a new version of the app:  npm run release -- 1.2.0
// It checks everything, builds the signed APK, and sends the commit and the tag to GitHub.
// Publishing the release there, with both files attached, is what sends it to phones.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const version = process.argv[2] ?? '';
const tag = `v${version}`;

function stop(reason) {
  console.error(reason);
  process.exit(1);
}

function run(command, args) {
  const { status } = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (status !== 0) stop(`Stopped at: ${command} ${args.join(' ')}`);
}

const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' }).stdout.trim();
const node = (...args) => run(process.execPath, args);

const read = (file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const write = (file, value) =>
  writeFileSync(join(root, file), `${JSON.stringify(value, null, 2)}\n`);
const code = (text) => text.split('.').reduce((sum, part) => sum * 100 + Number(part), 0);

if (!/^\d+\.\d{1,2}\.\d{1,2}$/.test(version)) stop('Usage: npm run release -- 1.2.0');
if (git('status', '--porcelain')) stop('Commit or undo the other changes first.');
if (git('branch', '--show-current') !== 'main') stop('Releases are made from the main branch.');
if (git('tag', '--list', tag)) stop(`${tag} already exists.`);
const description = read('package.json');
if (code(version) < code(description.version)) stop(`Now it is ${description.version}.`);

if (version !== description.version) {
  write('package.json', { ...description, version });
  const lock = read('package-lock.json');
  lock.version = version;
  lock.packages[''].version = version;
  write('package-lock.json', lock);
}

node('node_modules/@biomejs/biome/bin/biome', 'check', '.');
node('node_modules/typescript/bin/tsc', '-p', 'tsconfig.json');
node('node_modules/vitest/vitest.mjs', 'run');
node('tools/android.mjs', '-Dorg.gradle.jvmargs=-Xmx1200m');

if (git('status', '--porcelain'))
  run('git', ['commit', '--all', '--message', `Version ${version}`]);
run('git', ['tag', '--annotate', tag, '--message', `Kilo ${version}`]);
run('git', ['push', 'origin', 'main', tag]);

const repository = read('package.json').repository.url.replace(/^git\+|\.git$/g, '');
console.log(`
One step is left, and it sends the version to phones:
  1. open ${repository}/releases/new?tag=${tag}&title=Kilo+${version}
  2. attach both files, phones find the new version through latest.json:
     ${join(root, `release/kilo-${version}.apk`)}
     ${join(root, 'release/latest.json')}
  3. press "Publish release"`);
