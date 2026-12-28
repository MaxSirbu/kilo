import { useMemo, useRef, useState } from 'react';
import { addDays, dayOf } from '../core/dates.ts';
import {
  count,
  formatDay,
  formatDuration,
  formatWeight,
  formatWhole,
  nameOfDay,
} from '../core/format.ts';
import { say } from '../core/language.ts';
import { sum } from '../core/nutrition.ts';
import type { DiaryEntry, MealSlot, Nutrients, Template } from '../core/types.ts';
import { copyFromDayBefore, entryName, mealOf, saveAsRecipe } from '../data/meals.ts';
import { active, diary, measurements, settings, templates, workouts } from '../data/store.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openMenu, openSheet, toast } from '../ui/layers.tsx';
import { Screen, today } from '../ui/parts.tsx';
import { openFood } from './FoodPage.tsx';
import { amountText, openEntry, openNumbers } from './FoodSheets.tsx';
import { macrosText, NUTRIENTS, SLOT_ORDER, SLOTS } from './labels.ts';
import { openMeasure } from './MeasureSheet.tsx';
import { openScan } from './ProductPage.tsx';
import { openWorkoutDetail, volumeText } from './WorkoutDetail.tsx';
import { beginWorkout, openWorkout } from './WorkoutPage.tsx';
import { NoteSheet } from './WorkoutSheets.tsx';

const RADIUS = 56;
const ROUND = 2 * Math.PI * RADIUS;

function Ring({ eaten, target }: { eaten: number; target: number }) {
  const part = Math.min(1, target ? eaten / target : 0);
  const left = Math.round(target - eaten);
  return (
    <div className="ring">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle className="ring-track" cx="64" cy="64" r={RADIUS} />
        <circle
          className="ring-value"
          cx="64"
          cy="64"
          r={RADIUS}
          strokeDasharray={`${part * ROUND} ${ROUND}`}
          opacity={part ? 1 : 0}
        />
      </svg>
      <p>
        <b>{formatWhole(Math.abs(left))}</b>
        <span>{left >= 0 ? say('kcal left', 'kcal rămase') : say('kcal over', 'kcal peste')}</span>
      </p>
    </div>
  );
}

function Macro({ label, value, target }: { label: string; value: number; target: number }) {
  const part = target ? Math.min(1, value / target) : 0;
  return (
    <div className="macro">
      <span>{label}</span>
      <span>
        <b>{formatWhole(value)}</b> / {formatWhole(target)} g
      </span>
      <i>
        <i style={{ transform: `scaleX(${part})` }} />
      </i>
    </div>
  );
}

function Energy({ total, target }: { total: Nutrients; target: Nutrients }) {
  return (
    <section
      className="card energy"
      aria-label={say('Calories and macros', 'Calorii și macronutrienți')}
    >
      <Ring eaten={total.kcal} target={target.kcal} />
      <div className="macros">
        {NUTRIENTS().map(([key, label]) => (
          <Macro key={key} label={label} value={total[key] ?? 0} target={target[key] ?? 0} />
        ))}
      </div>
      <p className="eaten">
        {formatWhole(total.kcal)} {say('of', 'din')} {formatWhole(target.kcal)} kcal
      </p>
    </section>
  );
}

/** Writes numbers on the day, without a food and without a meal. */
const quickAdd = (day: string) =>
  openNumbers({ day, slot: 'day' }, (entry) => {
    const what = entry.kcal ? `${formatWhole(entry.kcal)} kcal` : macrosText(entry);
    toast(say(`Added ${what}.`, `Am adăugat ${what}.`), {
      label: say('Undo', 'Anulează'),
      run: () => diary.remove(entry.id),
    });
  });

function Meal({ day, slot, list }: { day: string; slot: MealSlot; list: DiaryEntry[] }) {
  const place = { day, slot };
  const before = diary.use().some((one) => one.slot === slot && one.day === addDays(day, -1));
  const copy = () => {
    const copies = copyFromDayBefore(place);
    toast(
      `${say('Copied', 'Am copiat')} ${count(copies.length, say('food', 'aliment'), say('foods', 'alimente'))}.`,
      {
        label: say('Undo', 'Anulează'),
        run: () => diary.remove(...copies.map((entry) => entry.id)),
      },
    );
  };
  const menu = () =>
    openMenu(SLOTS[slot], [
      before && {
        icon: 'content_copy',
        label: say('Copy from the day before', 'Copiază din ziua dinainte'),
        run: copy,
      },
      {
        icon: 'menu_book',
        label: say('Save meal as recipe', 'Salvează masa ca rețetă'),
        run: () =>
          openSheet((close) => (
            <NoteSheet
              close={close}
              title={say('New recipe', 'Rețetă nouă')}
              label={say('Name', 'Nume')}
              lines={false}
              value=""
              save={(name) => {
                saveAsRecipe(name.trim() || SLOTS[slot], list);
                toast(
                  say(
                    'Recipe saved. You will find it when you add food.',
                    'Rețeta a fost salvată. O găsești când adaugi mâncare.',
                  ),
                );
              }}
            />
          )),
      },
      {
        icon: 'delete',
        label: say('Clear the meal', 'Golește masa'),
        bad: true,
        run: () => {
          diary.remove(...list.map((entry) => entry.id));
          toast(`${SLOTS[slot]}: ${say('everything deleted.', 'am șters tot.')}`, {
            label: say('Undo', 'Anulează'),
            run: () => diary.put(...list),
          });
        },
      },
    ]);
  return (
    <section className="card meal" aria-label={SLOTS[slot]}>
      <header>
        <h3>{SLOTS[slot]}</h3>
        {list.length > 0 && (
          <>
            <span>{formatWhole(sum(list).kcal)} kcal</span>
            <IconButton
              icon="more_vert"
              label={say(`Options for ${SLOTS[slot]}`, `Opțiuni pentru ${SLOTS[slot]}`)}
              onClick={menu}
            />
          </>
        )}
      </header>
      {list.map((entry) => (
        <button key={entry.id} type="button" className="meal-row" onClick={() => openEntry(entry)}>
          <span className="grow">
            {entryName(entry)}
            <small>{amountText(entry)}</small>
          </span>
          <span>{formatWhole(entry.kcal)}</span>
        </button>
      ))}
      {/* The button for the whole day is right above. */}
      {slot !== 'day' && (
        <div className="meal-foot">
          <button type="button" className="text-button" onClick={() => openFood(place)}>
            {say('Add', 'Adaugă')}
            <span className="unseen">
              {' '}
              {say('to', 'la')} {SLOTS[slot]}
            </span>
          </button>
          {list.length === 0 && before && (
            <button type="button" className="text-button" onClick={copy}>
              {say('Same as the day before', 'Ca în ziua dinainte')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** The template that waits the longest, because plans go in a circle. */
function nextTemplate(list: readonly Template[]): Template | undefined {
  const used = list.filter((template) => template.usedAt);
  return [...used].sort((a, b) => (a.usedAt ?? 0) - (b.usedAt ?? 0))[0];
}

function Training({ day }: { day: string }) {
  const all = workouts.use();
  const plans = templates.use();
  const running = active.use();
  const { units } = settings.use();
  const now = today.use();
  const done = all.filter((workout) => dayOf(workout.start) === day);
  const next = nextTemplate(plans);
  if (day !== now && done.length === 0) return null;
  return (
    <>
      <h2 className="heading">{say('Workout', 'Antrenament')}</h2>
      {done.map((workout) => (
        <button
          key={workout.id}
          type="button"
          className="card trained-row"
          onClick={() => openWorkoutDetail(workout.id)}
        >
          <span className="grow">
            <b>{workout.name}</b>
            <small>
              {formatDuration((workout.end - workout.start) / 1000)}, {volumeText(workout, units)}
            </small>
          </span>
          <Icon name="chevron_right" />
        </button>
      ))}
      {day === now && done.length === 0 && (
        <div className="pad start">
          <button
            type="button"
            className="button wide"
            onClick={() => (running ? openWorkout() : beginWorkout(next))}
          >
            {running
              ? say('Resume workout', 'Continuă antrenamentul')
              : next
                ? say(`Start ${next.name}`, `Începe ${next.name}`)
                : say('Start workout', 'Începe antrenamentul')}
          </button>
          {!running && next && (
            <button type="button" className="text-button" onClick={() => beginWorkout()}>
              {say('Start an empty one', 'Începe unul gol')}
            </button>
          )}
        </div>
      )}
    </>
  );
}

function Weight({ day }: { day: string }) {
  const list = measurements.use();
  const { units } = settings.use();
  const last = list.findLast((entry) => entry.kind === 'weight' && entry.day <= day);
  return (
    <button type="button" className="card trained-row" onClick={() => openMeasure('weight', day)}>
      <Icon name="scale" />
      <span className="grow">
        <b>{last ? formatWeight(last.value, units) : say('Your weight', 'Greutatea ta')}</b>
        <small>
          {last
            ? last.day === day
              ? say('Logged on this day', 'Notat în această zi')
              : say(`From ${formatDay(last.day)}`, `Din ${formatDay(last.day).toLowerCase()}`)
            : say('Not logged yet', 'Încă nenotată')}
        </small>
      </span>
      <span className="link">
        {last?.day === day ? say('Edit', 'Schimbă') : say('Log', 'Notează')}
      </span>
    </button>
  );
}

export function TodayScreen() {
  const now = today.use();
  const list = diary.use();
  const { target } = settings.use();
  // Nothing chosen means the day of today, also after midnight.
  const [chosen, setChosen] = useState<string>();
  const day = chosen ?? now;
  const picker = useRef<HTMLInputElement>(null);
  const entries = useMemo(() => list.filter((entry) => entry.day === day), [list, day]);
  const loose = mealOf(entries, { day, slot: 'day' });
  const go = (next: string) => setChosen(next === now ? undefined : next);

  return (
    <Screen
      title={nameOfDay(day, now)}
      actions={
        <>
          {day !== now && (
            <button type="button" className="text-button" onClick={() => setChosen(undefined)}>
              {say('Today', 'Azi')}
            </button>
          )}
          <IconButton
            icon="chevron_left"
            label={say('Previous day', 'Ziua dinainte')}
            onClick={() => go(addDays(day, -1))}
          />
          <IconButton
            icon="chevron_right"
            label={say('Next day', 'Ziua următoare')}
            disabled={day >= addDays(now, 1)}
            onClick={() => go(addDays(day, 1))}
          />
        </>
      }
      className="today"
    >
      <button type="button" className="today-date" onClick={() => picker.current?.showPicker?.()}>
        {formatDay(day)}
        <Icon name="keyboard_arrow_down" size={20} />
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-label={say('Choose the day', 'Alege ziua')}
          value={day}
          max={addDays(now, 1)}
          onChange={(event) => event.target.value && go(event.target.value)}
        />
      </button>
      <Energy total={sum(entries)} target={target} />
      <div className="pad quick-add">
        <button type="button" className="button quiet" onClick={openScan}>
          <Icon name="barcode_scanner" />
          {say('Scan', 'Scanează')}
          <span className="unseen"> {say('a product', 'un produs')}</span>
        </button>
        <button type="button" className="button quiet" onClick={() => quickAdd(day)}>
          <Icon name="add" />
          {say('Quick add', 'Adaugă rapid')}
        </button>
      </div>
      {loose.length > 0 && <Meal day={day} slot="day" list={loose} />}
      <h2 className="heading">{say('Meals', 'Mese')}</h2>
      {SLOT_ORDER.map((slot) => (
        <Meal key={slot} day={day} slot={slot} list={mealOf(entries, { day, slot })} />
      ))}
      <Training day={day} />
      <h2 className="heading">{say('Weight', 'Greutate')}</h2>
      <Weight day={day} />
    </Screen>
  );
}
