import { useMemo, useState } from 'react';
import { addDays, dayOf, weekOf } from '../core/dates.ts';
import {
  count,
  formatDay,
  formatDayShort,
  formatDayYear,
  formatMonthShort,
  formatNumber,
  formatShort,
  formatWhole,
  toUnits,
} from '../core/format.ts';
import { say } from '../core/language.ts';
import { workoutVolume } from '../core/lifting.ts';
import type { DiaryEntry, MeasureKind, Muscle, Workout } from '../core/types.ts';
import { MUSCLES } from '../data/exercises.ts';
import { exerciseOf, trackingOf } from '../data/library.ts';
import { diary, measurements, settings, workouts } from '../data/store.ts';
import { BarChart, LineChart } from '../ui/Charts.tsx';
import { BodyMap } from '../ui/Figure.tsx';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openPage } from '../ui/layers.tsx';
import { Empty, Screen, Segments, today } from '../ui/parts.tsx';
import { MEASURES, openMeasure, shownValue, unitOf } from './MeasureSheet.tsx';
import { openSettings } from './SettingsPage.tsx';

type Span = 'month' | 'quarter' | 'year';
const SPANS = () =>
  [
    ['month', say('30 days', '30 de zile')],
    ['quarter', say('3 months', '3 luni')],
    ['year', say('1 year', 'Un an')],
  ] as const;
const DAYS: Record<Span, number> = { month: 30, quarter: 91, year: 364 };

interface Week {
  monday: string;
  times: number;
  kg: number;
}

function weeksOf(list: readonly Workout[], now: string, weeks: number): Week[] {
  const last = weekOf(now);
  const found = new Map<string, Week>();
  for (let back = weeks - 1; back >= 0; back--) {
    const monday = addDays(last, -7 * back);
    found.set(monday, { monday, times: 0, kg: 0 });
  }
  for (const workout of list) {
    const week = found.get(weekOf(dayOf(workout.start)));
    if (!week) continue;
    week.times += 1;
    week.kg += workoutVolume(workout.items, trackingOf);
  }
  return [...found.values()];
}

const weekLabel = (monday: string) =>
  `${formatDayShort(monday)} – ${formatDayShort(addDays(monday, 6))}`;

/** The name of a month under the first week of it, when there is room. */
const monthLabels = (mondays: readonly string[]) => (at: number) => {
  const monday = mondays[at];
  if (!monday || Number(monday.slice(8)) > 7) return undefined;
  const month = formatMonthShort(monday);
  const often = mondays.length > 30 && Number(monday.slice(5, 7)) % 2 === 0;
  return often ? undefined : month;
};

function dayTotals(list: readonly DiaryEntry[], now: string, days: number) {
  const first = addDays(now, 1 - days);
  const found = new Map<string, { kcal: number; protein: number; fiber: number }>();
  for (const entry of list) {
    if (entry.day < first || entry.day > now) continue;
    const day = found.get(entry.day) ?? { kcal: 0, protein: 0, fiber: 0 };
    day.kcal += entry.kcal;
    day.protein += entry.protein;
    day.fiber += entry.fiber ?? 0;
    found.set(entry.day, day);
  }
  return found;
}

/** Sets done for each muscle. A muscle that only helps counts as half a set. */
function muscleSets(list: readonly Workout[], from: string) {
  const sets = new Map<Muscle, number>();
  for (const workout of list) {
    if (dayOf(workout.start) < from) continue;
    for (const item of workout.items) {
      const { muscle, also } = exerciseOf(item.exerciseId);
      const done = item.sets.filter((set) => set.kind !== 'warmup').length;
      sets.set(muscle, (sets.get(muscle) ?? 0) + done);
      for (const one of also) sets.set(one, (sets.get(one) ?? 0) + done / 2);
    }
  }
  return [...sets]
    .filter(([muscle]) => muscle !== 'cardio' && muscle !== 'full')
    .sort((a, b) => b[1] - a[1]);
}

function Muscles({ list, now }: { list: readonly Workout[]; now: string }) {
  const sets = useMemo(() => muscleSets(list, addDays(now, -6)), [list, now]);
  const most = sets[0]?.[1] ?? 0;
  if (!most) return null;
  const levels = Object.fromEntries(sets.map(([muscle, value]) => [muscle, value / most]));
  return (
    <>
      <h2 className="heading">{say('Muscles, last 7 days', 'Mușchi, ultimele 7 zile')}</h2>
      <div className="worked muscles">
        <BodyMap levels={levels} />
        <ul>
          {sets.slice(0, 6).map(([muscle, value]) => (
            <li key={muscle}>
              <span>{MUSCLES[muscle]}</span>
              <span className="soft">
                {value % 1
                  ? `${formatNumber(value)} ${say('sets', 'serii')}`
                  : count(value, say('set', 'serie'), say('sets', 'serii'))}
              </span>
              <i>
                <i style={{ transform: `scaleX(${value / most})` }} />
              </i>
            </li>
          ))}
        </ul>
      </div>
      <p className="note small">
        {say(
          'Muscles that only help in an exercise count as half.',
          'Mușchii care doar ajută la un exercițiu se numără pe jumătate.',
        )}
      </p>
    </>
  );
}

function Food({ now, days }: { now: string; days: number }) {
  const list = diary.use();
  const { target } = settings.use();
  const totals = useMemo(() => dayTotals(list, now, days), [list, now, days]);
  if (totals.size === 0) return null;
  // The day of today is not over, so it does not pull the average down.
  const whole = [...totals].filter(([day]) => day !== now);
  const mean = (days: typeof whole, key: 'kcal' | 'protein' | 'fiber') =>
    days.length ? days.reduce((all, [, day]) => all + day[key], 0) / days.length : 0;

  // A bar for each day of a month. In a longer time the days would be thinner than a line, so a
  // bar is a week, with the average of its written days.
  const daily = days <= 31;
  const points = daily
    ? Array.from({ length: days }, (_, at) => {
        const day = addDays(now, at + 1 - days);
        return {
          label: formatDay(day),
          start: day,
          value: Math.round(totals.get(day)?.kcal ?? 0),
        };
      })
    : weeksOf([], now, Math.ceil(days / 7)).map(({ monday }) => ({
        label: weekLabel(monday),
        start: monday,
        value: Math.round(
          mean(
            whole.filter(([day]) => weekOf(day) === monday),
            'kcal',
          ),
        ),
      }));
  return (
    <>
      <h2 className="heading">{say('Calories per day', 'Calorii pe zi')}</h2>
      <BarChart
        title={
          daily
            ? say('Calories on each day', 'Caloriile din fiecare zi')
            : say('Average daily calories, by week', 'Media zilnică de calorii, pe săptămâni')
        }
        points={points}
        goal={target.kcal}
        format={(value) => (value ? `${formatWhole(value)} kcal` : say('Not logged', 'Nenotat'))}
        axis={(value) => formatWhole(value)}
        labels={
          daily
            ? (at) => (at % 7 === 2 ? formatDayShort(points[at]?.start ?? now) : undefined)
            : monthLabels(points.map((point) => point.start))
        }
        summary={
          whole.length
            ? {
                value: `${formatWhole(mean(whole, 'kcal'))} kcal`,
                text: say(
                  `on average, ${formatWhole(mean(whole, 'protein'))} g protein, ${formatWhole(mean(whole, 'fiber'))} g fiber`,
                  `în medie, ${formatWhole(mean(whole, 'protein'))} g proteine, ${formatWhole(mean(whole, 'fiber'))} g fibre`,
                ),
              }
            : undefined
        }
      />
      <p className="note small under-chart">
        {say(
          `The dashed line is today's target, ${formatWhole(target.kcal)} kcal.`,
          `Linia întreruptă e ținta de azi, ${formatWhole(target.kcal)} kcal.`,
        )}
        {!daily && say(' Each bar is the average of a week.', ' O coloană e media unei săptămâni.')}
      </p>
    </>
  );
}

function Weight({ from }: { from: string }) {
  const list = measurements.use();
  const { units } = settings.use();
  const weights = list.filter((entry) => entry.kind === 'weight');
  const points = weights.filter((entry) => entry.day >= from);
  const first = points[0];
  const last = points.at(-1);
  const change = first && last ? toUnits(last.value, units) - toUnits(first.value, units) : 0;
  return (
    <>
      <h2 className="heading">
        {say('Weight', 'Greutate')}
        <IconButton
          icon="add"
          label={say('Log your weight', 'Notează greutatea')}
          onClick={() => openMeasure('weight')}
          accent
        />
      </h2>
      {points.length > 0 && last ? (
        <LineChart
          title={say('Body weight', 'Greutatea corpului')}
          points={points.map((entry) => ({
            label: formatDayShort(entry.day),
            value: shownValue('weight', entry.value, units),
          }))}
          format={(value) => `${formatShort(value)} ${units}`}
          axis={formatShort}
          summary={
            points.length > 1
              ? {
                  value: `${formatShort(shownValue('weight', last.value, units))} ${units}`,
                  text: `${change > 0 ? '+' : '−'}${formatShort(Math.abs(change))} ${units} ${say('in this period', 'în perioada aleasă')}`,
                }
              : undefined
          }
        />
      ) : (
        <p className="note">
          {weights.length
            ? say('No measurements in this period.', 'Nicio măsurătoare în perioada aleasă.')
            : say(
                'Log your weight once a week and see here how it changes.',
                'Notează-ți greutatea o dată pe săptămână și vezi aici cum se schimbă.',
              )}
        </p>
      )}
    </>
  );
}

function Measures() {
  const list = measurements.use();
  const { units } = settings.use();
  const kinds = (Object.keys(MEASURES) as MeasureKind[]).filter((kind) => kind !== 'weight');
  return (
    <>
      <h2 className="heading">{say('Measurements', 'Măsurători')}</h2>
      <div className="lines">
        {kinds.map((kind) => {
          const last = list.findLast((entry) => entry.kind === kind);
          return (
            <button
              key={kind}
              type="button"
              className="row"
              onClick={() => (last ? openMeasures(kind) : openMeasure(kind))}
            >
              <span className="grow">{MEASURES[kind]}</span>
              <span className="end">
                {last ? `${formatShort(last.value)} ${unitOf(kind, units)}` : say('Log', 'Notează')}
              </span>
              <Icon name="chevron_right" size={20} />
            </button>
          );
        })}
      </div>
      <button type="button" className="row all-weights" onClick={() => openMeasures('weight')}>
        {say('All logged weights', 'Toate greutățile notate')}
      </button>
    </>
  );
}

const openMeasures = (kind: MeasureKind) =>
  openPage((close) => <MeasuresPage kind={kind} close={close} />, `measures ${kind}`);

function MeasuresPage({ kind, close }: { kind: MeasureKind; close: () => void }) {
  const list = measurements.use().filter((entry) => entry.kind === kind);
  const { units } = settings.use();
  const unit = unitOf(kind, units);
  return (
    <Screen
      title={MEASURES[kind]}
      back={close}
      actions={
        <IconButton
          icon="add"
          label={say('Log', 'Notează')}
          onClick={() => openMeasure(kind)}
          accent
        />
      }
    >
      {list.length > 1 && (
        <LineChart
          title={MEASURES[kind]}
          points={list.map((entry) => ({
            label: formatDayShort(entry.day),
            value: shownValue(kind, entry.value, units),
          }))}
          format={(value) => `${formatShort(value)} ${unit}`}
          axis={formatShort}
        />
      )}
      {list.length === 0 && (
        <Empty
          title={say('Nothing logged', 'Nimic notat')}
          text={say(
            'Tap the plus to add your first measurement.',
            'Apasă pe plus ca să scrii prima măsurătoare.',
          )}
        />
      )}
      <div className="lines measures">
        {[...list].reverse().map((entry) => (
          <button
            key={entry.id}
            type="button"
            className="row"
            onClick={() => openMeasure(kind, entry.day, entry)}
          >
            <span className="grow">{formatDayYear(entry.day)}</span>
            <b>
              {formatShort(shownValue(kind, entry.value, units))} {unit}
            </b>
          </button>
        ))}
      </div>
    </Screen>
  );
}

export function ProgressScreen() {
  const list = workouts.use();
  const now = today.use();
  const { weeklyGoal, units } = settings.use();
  const [span, setSpan] = useState<Span>('quarter');
  const days = DAYS[span];
  const weeks = useMemo(() => weeksOf(list, now, Math.ceil(days / 7)), [list, now, days]);
  const mondays = weeks.map((week) => week.monday);
  const thisWeek = weeks.at(-1)?.times ?? 0;

  return (
    <Screen
      title={say('Progress', 'Progres')}
      actions={
        <IconButton icon="settings" label={say('Settings', 'Setări')} onClick={openSettings} />
      }
    >
      <Segments
        label={say('Period', 'Perioada')}
        value={span}
        options={SPANS()}
        onChange={setSpan}
      />
      <h2 className="heading">{say('Workouts per week', 'Antrenamente pe săptămână')}</h2>
      <BarChart
        title={say(
          'How many workouts you did each week',
          'Câte antrenamente ai făcut în fiecare săptămână',
        )}
        points={weeks.map((week) => ({ label: weekLabel(week.monday), value: week.times }))}
        goal={weeklyGoal}
        format={(value) =>
          count(value, say('workout', 'antrenament'), say('workouts', 'antrenamente'))
        }
        axis={(value) => (value % 1 ? '' : String(value))}
        labels={monthLabels(mondays)}
        summary={{
          value: `${thisWeek} ${say('of', 'din')} ${weeklyGoal}`,
          text: say('this week', 'săptămâna aceasta'),
        }}
      />
      {weeks.some((week) => week.kg > 0) && (
        <>
          <h2 className="heading">{say('Volume per week', 'Volum pe săptămână')}</h2>
          <BarChart
            title={say('Weight lifted each week', 'Kilogramele ridicate în fiecare săptămână')}
            points={weeks.map((week) => ({
              label: weekLabel(week.monday),
              value: Math.round(toUnits(week.kg, units)),
            }))}
            format={(value) => `${formatWhole(value)} ${units}`}
            axis={(value) => (value >= 1000 ? `${formatShort(value / 1000)}k` : formatShort(value))}
            labels={monthLabels(mondays)}
          />
        </>
      )}
      <Muscles list={list} now={now} />
      <Weight from={addDays(now, -days)} />
      <Food now={now} days={days} />
      <Measures />
    </Screen>
  );
}
