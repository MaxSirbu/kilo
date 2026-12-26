import { useMemo, useState } from 'react';
import { addMonths, dayOf, monthGrid, monthOf } from '../core/dates.ts';
import { count, formatDay, formatDuration, formatMonth } from '../core/format.ts';
import { say } from '../core/language.ts';
import { measure } from '../core/lifting.ts';
import type { SetEntry, Workout, WorkoutItem } from '../core/types.ts';
import { exerciseOf, trackingOf } from '../data/library.ts';
import { exercises, settings, workouts } from '../data/store.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openMenu } from '../ui/layers.tsx';
import { Empty, Screen, today } from '../ui/parts.tsx';
import { setText } from './labels.ts';
import {
  openWorkoutDetail,
  recordCount,
  removeWorkout,
  saveAsTemplate,
  volumeText,
} from './WorkoutDetail.tsx';
import { beginWorkout } from './WorkoutPage.tsx';

const letters = () => [...say('MTWTFSS', 'LMMJVSD')];

function bestSet(item: WorkoutItem): SetEntry | undefined {
  const tracking = trackingOf(item.exerciseId);
  const kind = (
    {
      weight: 'max',
      weighted: 'weight',
      assisted: 'assist',
      reps: 'reps',
      duration: 'time',
      cardio: 'distance',
    } as const
  )[tracking];
  return item.sets
    .filter((set) => set.kind !== 'warmup')
    .reduce<SetEntry | undefined>(
      (best, set) => (!best || measure(set, kind) > measure(best, kind) ? set : best),
      undefined,
    );
}

function WorkoutCard({ workout }: { workout: Workout }) {
  const { units } = settings.use();
  const records = recordCount(workout.id);
  return (
    <article className="card past">
      <button type="button" className="past-open" onClick={() => openWorkoutDetail(workout.id)}>
        <b>{workout.name}</b>
        <span className="soft small">{formatDay(dayOf(workout.start))}</span>
        <span className="past-facts">
          <span>
            <Icon name="schedule" size={18} />
            {formatDuration((workout.end - workout.start) / 1000)}
          </span>
          <span>
            <Icon name="weight" size={18} />
            {volumeText(workout, units)}
          </span>
          {records > 0 && (
            <span>
              <Icon name="trophy" size={18} />
              {count(records, 'record', say('records', 'recorduri'))}
            </span>
          )}
        </span>
        <span className="past-table">
          <span className="past-head">
            <span>{say('Exercise', 'Exercițiu')}</span>
            <span>{say('Best set', 'Cea mai bună serie')}</span>
          </span>
          {workout.items.map((item) => {
            const best = bestSet(item);
            return (
              <span key={item.id}>
                <span>
                  {item.sets.length} × {exerciseOf(item.exerciseId).name}
                </span>
                <span>{best && setText(best, trackingOf(item.exerciseId), units)}</span>
              </span>
            );
          })}
        </span>
      </button>
      <IconButton
        icon="more_vert"
        label={say(`Options for ${workout.name}`, `Opțiuni pentru ${workout.name}`)}
        onClick={() =>
          openMenu(workout.name, [
            {
              icon: 'play_arrow',
              label: say('Do it again', 'Fă-l din nou'),
              run: () => beginWorkout(workout),
            },
            {
              icon: 'content_copy',
              label: say('Save as template', 'Salvează ca șablon'),
              run: () => saveAsTemplate(workout),
            },
            {
              icon: 'delete',
              label: say('Delete', 'Șterge'),
              bad: true,
              run: () => removeWorkout(workout),
            },
          ])
        }
      />
    </article>
  );
}

const PAGE = 20;

export function HistoryScreen() {
  const list = workouts.use();
  const now = today.use();
  exercises.use();
  const [month, setMonth] = useState(monthOf(now));
  const [day, setDay] = useState<string>();
  const [shown, setShown] = useState(PAGE);
  const days = useMemo(() => new Set(list.map((workout) => dayOf(workout.start))), [list]);

  const newest = useMemo(() => [...list].reverse(), [list]);
  const chosen = day ? newest.filter((workout) => dayOf(workout.start) === day) : newest;
  const visible = chosen.slice(0, shown);

  return (
    <Screen title={say('History', 'Istoric')}>
      <section className="calendar" aria-label="Calendar">
        <header>
          <IconButton
            icon="chevron_left"
            label={say('Previous month', 'Luna dinainte')}
            onClick={() => setMonth(addMonths(month, -1))}
          />
          <b>{formatMonth(month)}</b>
          <IconButton
            icon="chevron_right"
            label={say('Next month', 'Luna următoare')}
            disabled={month >= monthOf(now)}
            onClick={() => setMonth(addMonths(month, 1))}
          />
        </header>
        <div className="days" aria-hidden="true">
          {letters().map((letter, at) => (
            <span key={at}>{letter}</span>
          ))}
        </div>
        <div className="days">
          {monthGrid(month).map((cell, at) =>
            cell === null ? (
              <span key={at} />
            ) : (
              <button
                key={cell}
                type="button"
                disabled={!days.has(cell)}
                className={`${days.has(cell) ? 'trained' : ''}${cell === now ? ' now' : ''}`}
                aria-pressed={cell === day}
                aria-label={`${formatDay(cell)}${days.has(cell) ? say(', workout', ', antrenament') : ''}`}
                onClick={() => setDay(cell === day ? undefined : cell)}
              >
                {Number(cell.slice(8))}
              </button>
            ),
          )}
        </div>
      </section>
      {day && (
        <h2 className="heading">
          {formatDay(day)}
          <button type="button" className="text-button small" onClick={() => setDay(undefined)}>
            {say('Show all', 'Arată toate')}
          </button>
        </h2>
      )}
      {list.length === 0 && (
        <Empty
          title={say('No workouts', 'Niciun antrenament')}
          text={say(
            'Finished workouts appear here, with their sets and records.',
            'Aici apar antrenamentele terminate, cu seriile și recordurile lor.',
          )}
        >
          <button type="button" className="button quiet" onClick={() => beginWorkout()}>
            {say('Start your first', 'Începe primul')}
          </button>
        </Empty>
      )}
      {visible.map((workout, at) => {
        const own = monthOf(dayOf(workout.start));
        const before = visible[at - 1];
        const first = !day && (!before || monthOf(dayOf(before.start)) !== own);
        return (
          <div key={workout.id}>
            {first && (
              <h2 className="heading">
                {formatMonth(own)}
                <span className="soft small">
                  {count(
                    list.filter((one) => monthOf(dayOf(one.start)) === own).length,
                    say('workout', 'antrenament'),
                    say('workouts', 'antrenamente'),
                  )}
                </span>
              </h2>
            )}
            <WorkoutCard workout={workout} />
          </div>
        );
      })}
      {chosen.length > shown && (
        <div className="pad">
          <button
            type="button"
            className="button plain wide"
            onClick={() => setShown(shown + PAGE)}
          >
            {say('Show more', 'Arată mai multe')}
          </button>
        </div>
      )}
    </Screen>
  );
}
