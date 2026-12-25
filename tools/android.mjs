// Makes the Android app.
//   npm run android            the signed app for the phone, in release/
//   npm run android -- debug   a test app that installs beside it
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const debug = process.argv.includes('debug');

if (!existsSync(join(root, 'public/pictures'))) {
  console.error('The pictures of the exercises are missing. Run first: npm run pictures');
  process.exit(1);
}
if (!debug && !existsSync(join(root, 'android/keystore.properties'))) {
  console.error('There is no key to sign with, see README. Or run: npm run android -- debug');
  process.exit(1);
}

// Java, the Android SDK and Gradle's downloads can live together, outside of the project.
const tools = process.env.ANDROID_TOOLS ?? resolve(root, '../../../AndroidTools');
const env = { ...process.env };
if (existsSync(tools)) {
  env.JAVA_HOME = join(tools, 'jdk');
  env.ANDROID_HOME = join(tools, 'sdk');
  env.ANDROID_USER_HOME = join(tools, 'user');
  env.GRADLE_USER_HOME = join(tools, 'gradle');
  const path = Object.keys(env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';
  env[path] = [join(env.JAVA_HOME, 'bin'), env[path]].join(delimiter);
}

function run(command, args, cwd = root) {
  const { status, error } = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (status !== 0) {
    if (error) console.error(error.message);
    process.exit(status ?? 1);
  }
}

run(process.execPath, ['node_modules/vite/bin/vite.js', 'build']);
run(process.execPath, ['node_modules/@capacitor/cli/bin/capacitor', 'sync', 'android']);

const kind = debug ? 'debug' : 'release';
const android = join(root, 'android');
run(
  env.JAVA_HOME ? join(env.JAVA_HOME, 'bin/java') : 'java',
  [
    '-jar',
    join(android, 'gradle/wrapper/gradle-wrapper.jar'),
    debug ? 'assembleDebug' : 'assembleRelease',
    '--console=plain',
    ...process.argv.slice(2).filter((option) => option.startsWith('-')),
  ],
  android,
);

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const made = join(android, `app/build/outputs/apk/${kind}/app-${kind}.apk`);
const target = join(root, `release/kilo-${version}${debug ? '-debug' : ''}.apk`);
mkdirSync(join(root, 'release'), { recursive: true });
copyFileSync(made, target);
if (!debug) {
  // Installed apps read this file from the newest release, see Updater.java. The code is the one
  // of android/app/build.gradle.
  const apk = readFileSync(target);
  const latest = {
    version,
    code: version.split('.').reduce((sum, part) => sum * 100 + Number(part), 0),
    size: apk.length,
    sha256: createHash('sha256').update(apk).digest('hex'),
  };
  writeFileSync(join(root, 'release/latest.json'), `${JSON.stringify(latest, null, 2)}\n`);
}
console.log(`\nReady: ${target}`);
