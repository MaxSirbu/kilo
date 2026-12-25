---
name: Kilo
description: Workout log and calorie log, read in two seconds between sets
colors:
  ground: "#ffffff"
  ink: "#0f1115"
  soft: "#59616b"
  fill: "#f1f3f6"
  line: "#e1e5ea"
  accent: "#1269c0"
  accent-fill: "#1570cd"
  accent-tint: "#e6f1fc"
  done: "#147639"
  done-fill: "#1e9e52"
  done-tint: "#e5f6eb"
  warmup: "#a35200"
  failure: "#c4281f"
typography:
  title:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 500
  heading:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
  body:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  small:
    fontFamily: "Roboto, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  small: "10px"
  button: "12px"
  card: "14px"
spacing:
  side: "20px"
components:
  button:
    backgroundColor: "{colors.accent-fill}"
    textColor: "#ffffff"
    rounded: "{rounded.button}"
    height: "48px"
  set-row-done:
    backgroundColor: "{colors.done-tint}"
    textColor: "{colors.ink}"
  chip-chosen:
    backgroundColor: "{colors.accent-tint}"
    textColor: "{colors.accent}"
---

# Design System: Kilo

The values live in `src/styles/tokens.css`, for the light and the dark theme. The ones above are the
light theme.

## Overview

A log, not a coach. The person looks at the phone for two or three seconds, with one hand free, so
the page is white, the numbers are large and there is one blue for what can be pressed. The table of
sets is the one of Strong, because whoever trains already knows how to read it.

- One accent. Green only means "done".
- Rows and lines before cards. A card only for things opened as a whole: a meal, a template, a workout.
- The last result stands next to the next one.

## Colors

- **Accent** (#1269c0 for text, #1570cd for surfaces): buttons, links, the chosen tab, the marks of charts.
- **Done** (#147639, tint #e5f6eb): a finished set and the button that ends a workout.
- **Warm-up** (#a35200) and **failure** (#c4281f): the letter of the set. The letter says it too.
- **Ink** and **soft**: text and secondary text, both above 4.5:1 on every surface they stand on.

The dark theme has its own values. It is not the light one turned around.

## Typography

Roboto, the font of the phone, so nothing is loaded. Figures have equal widths, because the clock and
the table change while they are looked at. Two weights: 400 and 500. Sizes are in rem and follow the
text size of the phone.

## Layout

20 px at the sides. Large titles scroll under a bar that shows the small one. What is pressed often is
at the bottom: the tabs, the keypad, the main button of a page. Checked at 320 px with text at 130%.

## Elevation & Depth

Flat. A shadow only on what floats over a page: menus and messages. Behind a sheet the page darkens.

## Shapes

10 px for fields, 12 px for buttons, 14 px for cards. Round only for buttons that are an icon.

## Components

- **Set table**: number, last time, kilograms, repetitions, tick. A tap on the tick with empty fields
  takes the values of the last time. A finished row is green.
- **Keypad**: the app's own, with steps of a plate, the plates on the bar and "next". The keyboard of
  the phone would cover the table.
- **Ring**: what is left to eat today. Past the target it says by how much, without an alarm.
- **Charts**: one series, one axis, a thin grid. A touch shows the value of a day; a table holds the
  same numbers for a screen reader.
- **Body**: the worked muscles, in steps of the accent.

## Do's and Don'ts

- **Do** keep touch targets at 48 px.
- **Do** offer to undo a deletion instead of asking before it. Ask only when it cannot be undone.
- **Do** say what happened and what to do next when something fails.
- **Don't** praise or scold, and don't colour a day red for eating more.
- **Don't** add a second accent or a gradient.
- **Don't** animate numbers. Pages and sheets move, and with reduced motion they change at once.
