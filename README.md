<p align="center">
  <img src="docs/icon.png" width="112" alt="Kilo icon">
</p>

<h1 align="center">Kilo</h1>

<p align="center">
  Workouts and calories in one Android app.<br>
  No account, no server, no subscription: everything you log stays on your phone.
</p>

<p align="center">
  <img src="docs/screens/today.png" width="24%" alt="Today: calories left, macros and meals">
  <img src="docs/screens/workout.png" width="24%" alt="A workout in progress, with the sets done and the rest between them">
  <img src="docs/screens/exercise.png" width="24%" alt="The page of an exercise, with a picture of the movement and the muscles it works">
  <img src="docs/screens/progress.png" width="24%" alt="Progress: workouts and volume per week">
</p>

## What it does

### Workouts, in the style of Strong

- The set table shows what you lifted last time next to what you are about to lift. If you repeat it,
  one tap logs the set.
- Its own keypad, with steps the size of a plate and the plates to put on the bar.
- Rest timer, with a countdown in the notifications and an alarm that rings with the screen off too.
- Templates, supersets, warm-up sets, drop sets, sets to failure, notes.
- 277 exercises named as in Strong, pictures for 221 of them and a drawing of the muscles worked. You
  can add your own.
- Records, estimated 1RM, history and charts for each exercise.

### Calories

- Quick add: two taps and a number put calories on the day, with or without protein, carbs, fat and
  fiber. No food and no meal to choose.
- The calorie, macro and fiber target comes from age, height, weight, activity and goal, with the Mifflin-St
  Jeor formula. You can also type your own. It is an estimate, not medical advice.
- Barcodes: packaged products come from Open Food Facts, then stay on the phone.
- A list of basic foods that works without internet.
- Recipes with servings, saved meals, yesterday's meal copied with one tap.

### What is in it

- Scan a product in the shop and see its nutrition values first, each marked low, medium or high, then
  its additives, with the reason why some of them are flagged.
- A score from 0 to 100: 60 points for nutrition, 30 for additives, 10 for an organic label. Tap it to
  see how it was made.
- Better choices: similar products with a clearly better score.
- Allergens, ingredients, and a list of everything you scanned.

It covers the food and drinks that volunteers added to Open Food Facts. When the ingredients are missing
there, the app says so instead of guessing.

### Progress

- Workouts, volume and calories per week, muscles worked in the last 7 days.
- Weight and body measurements.
- A full backup to a file and back, plus your workouts as a CSV table.

### English and Romanian

The app starts in English. Settings has Romanian too, for everything except the names of the exercises:
screens, foods, instructions and notifications. The search understands both languages.

<p align="center">
  <img src="docs/screens/quick.png" width="24%" alt="Quick add: calories, protein, carbs, fat and fiber for the day">
  <img src="docs/screens/product.png" width="24%" alt="A scanned product: its score, then its nutrition values and additives">
  <img src="docs/screens/history.png" width="24%" alt="Workout history, with the calendar of the month">
  <img src="docs/screens/dark.png" width="24%" alt="The dark theme">
</p>

The person in the screenshots does not exist; `src/dev/demo.ts` makes up the data.

## Install

You need Android 8 or newer.

1. On your phone, open the [latest version](https://github.com/MaxSirbu/kilo/releases/latest) and
   download the `.apk` file.
2. Open the file. The first time, Android asks whether your browser may install apps.

From then on it updates itself. When you open it, it tells you if there is a new version on GitHub; the
first time, you allow it to install. After that, on Android 12 or newer, it checks and installs by
itself twice a day, over Wi-Fi, only while you are not using it and have no workout in progress. On
Android 8–11, the phone asks you to confirm each version. You can also check from Settings.

## Build

You need Node 24, JDK 21 and Android SDK 37.

```sh
npm install
npm run pictures            # downloads the exercise pictures, see below
npm run dev                 # in the browser, at http://localhost:5230
npm run android -- debug    # test APK, in release/
```

`http://localhost:5230/?demo` fills the app with the data from the screenshots. It deletes everything
that was there, but only in the browser.

For a signed APK, put your key in `android/keystore.properties`, then run `npm run android`:

```properties
storeFile=kilo.keystore
alias=kilo
password=…
```

The key files never go into git. Keep them safe: without them, a new version can no longer be installed
over the old one.

### A new version

`npm run release -- 1.2.0` checks everything, builds the signed APK and pushes the commit and the tag to
GitHub. Then you publish the version there with the two files from `release/`: `kilo-1.2.0.apk` and
`latest.json`. The second tells the phones which version it is, how large the file is and its SHA-256
sum. Without it, installed apps do not find out about the new version.

## How it is made

```
src/core/     logic without a screen or a database: 1RM, plates, records, calories, targets, language
src/data/     what is saved on the phone, the workout in progress, the backup, the lists
src/native/   what the phone can do: alarm, vibration, scanner, files, updates
src/ui/       the pieces: pages, sheets, fields, charts, the body drawing
src/screens/  the screens
android/      the Android app, the rest alarm and the updates (Java)
test/         tests for the calculations, saving, meals, lists and languages
```

React, TypeScript and Vite, packaged with Capacitor. The data lives in IndexedDB. The workout in progress
is written at every change, so it is not lost if the phone closes the app.

**The two languages** sit next to each other in the code: `say('Add set', 'Adaugă o serie')`. There are
no separate translation files to keep in step.

**The rest alarm** does not depend on the page: Android stops its timers when the screen turns off. The
page gives the phone the time the rest ends, and `AlarmManager` rings exactly then. While you are looking
at the app, it rings and vibrates without covering the screen with a notification.

**The score** is in `src/core/score.ts`. The nutrition part follows the points of Nutri-Score, the marks
low, medium and high follow the British front-of-pack labels, and the risks of additives, in
`src/data/additives.ts`, come from what EFSA and the WHO published. It is a guide for comparing products,
not medical advice.

**What leaves the phone**: the barcode you scan, the name you search for in Open Food Facts, and the
category of a scanned product, to find better ones. Only when you scan or search. For updates, the app reads the new version from GitHub and sends none of your data.
The phone's automatic cloud backup is turned off for the app.

```sh
npm test
npm run typecheck
npm run lint
```

## Pictures and data from others

- Exercise pictures: [Exercise data by RepDB (repdb.co)](https://repdb.co). They may be used in apps with
  this credit, but not republished, so they are not in the repository.
- Packaged products and the names of the additives: [Open Food Facts](https://world.openfoodfacts.org),
  ODbL license. Product pictures: CC BY-SA.
- Body drawing: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter), MIT.
- Icons: [Material Symbols](https://github.com/google/material-design-icons), Apache 2.0.

Details in [THIRD-PARTY.md](THIRD-PARTY.md). Kilo is not connected to the Strong app. The code is free
software under the [MIT license](LICENSE).
