# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(A web app inside a native Android shell, Capacitor. It ships only as an Android app.)

## Stack

delegated: React + TypeScript + Vite inside Capacitor for Android, IndexedDB on the phone.

## Users

One person who trains with weights and watches what they eat, on their own Android phone. In the gym: standing between sets, one hand free, sweaty fingers, 60-180 seconds of rest, looking at the phone for two or three seconds at a time. At the table or in the shop: adding a product in a few taps, often by its barcode.

## Product Purpose

Kilo keeps the workout log and the food log in one place. In the gym it shows what was lifted last time next to what has to be lifted now. During the day it shows how much is left to eat. Success: logging a set takes one tap when nothing changed, logging a usual food takes two.

## Positioning

One day, one page: the kilograms lifted, the kilograms on the scale and the kilocalories eaten belong to the same day and are read together. No account, no server, no subscription, no limit on routines.

## Operating Context

- Reference for the workout side: Strong (io.strongapp.strong). Kept from it: the set table with SET / PREVIOUS / KG / REPS / done, rest timer between sets, templates, warm-up, drop and failure sets, supersets, plate calculator, estimated 1RM, records, charts, body measurements.
- Works without internet. Only the first scan or an online search of a packaged product needs it (Open Food Facts), and new versions of the app, which it takes from the releases on GitHub.
- The rest timer must ring with the screen off.

## Capabilities and Constraints

- Interface in English by default, Romanian from Settings. Exercise names in English as in Strong, "Bench Press (Barbell)"; the search understands both languages.
- Food: barcode scanning, macronutrients with their own targets, saved meals and recipes, a daily target computed from height, weight, age and goal, which can be changed by hand.
- Scanning in the shop: nutrition values first, then the additives, a score from 0 to 100 and better choices of the same kind. What is not known is said, never guessed.
- Data stays on the phone. The whole of it can be saved to and restored from a file.
- Kilograms and kilocalories. Pounds as a setting.
- No medical claims. The computed target is an estimate and says so.

## Brand Commitments

- Name: Kilo.

## Evidence on Hand

- Exercises: a list of our own, with names in the style of Strong. Pictures by RepDB, free in apps with a visible credit, not kept in the repository.
- Food data: Open Food Facts, ODbL, needs attribution in the app.
- No user data yet. Screenshots use demonstration data.

## Product Principles

1. The last result is always next to the next one.
2. One tap when nothing changed.
3. Numbers are read from arm's length, in two seconds.
4. Nothing asks for an account, a network or money.
5. The app reports; it does not praise or scold.

## Accessibility & Inclusion

Large text settings of the phone must work. Touch targets of at least 48 px. State never told by color alone. Motion follows the system's reduced-motion setting.
