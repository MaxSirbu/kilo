import { useMemo } from 'react';
import { dayOf } from '../core/dates.ts';
import { copyItems } from '../core/editing.ts';
import {
  count,
  formatDay,
  formatDuration,
  formatNumber,
  formatShort,
  formatTime,
  toUnits,
} from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { isFilled, oneRepMax, setMark, workoutVolume } from '../core/lifting.ts';
import type { Workout } from '../core/types.ts';
import { exerciseOf, trackingOf, workoutRecords } from '../data/library.ts';
import { settings, templates, workouts } from '../data/store.ts';
import { Thumb } from '../ui/Figure.tsx';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { ask, openMenu, openPage, openSheet, toast } from '../ui/layers.tsx';
import { NumberField, Screen } from '../ui/parts.tsx';
import { openExercise } from './ExercisePage.tsx';
import { RECORD_SHORT, setText } from './labels.ts';
import { WorkoutEditor } from './WorkoutEditor.tsx';
import { beginWorkout } from './WorkoutPage.tsx';
import { NoteSheet } from './WorkoutSheets.tsx';

export function openWorkoutDetail(id: string, fresh = false) {
  openPage((close) => <WorkoutDetail id={id} close={close} fresh={fresh} />, `workout ${id}`);
}

export const recordCount = (id: string) =>
  [...(workoutRecords().get(id)?.values() ?? [])].reduce((all, kinds) => all + kinds.length, 0);

export function volumeText(workout: Workout, units: 'kg' | 'lb'): string {
  const total = toUnits(workoutVolume(workout.items, trackingOf), units);
  return total ? `${formatNumber(Math.round(total))} ${units}` : '–';
}

export function saveAsTemplate(workout: Workout) {
  const last = Math.max(0, ...templates.get().map((template) => template.order));
  templates.put({
    id: newId(),
    name: workout.name,
    order: last + 1,
    items: copyItems(workout.items),
  });
  toast(say('Workout saved as a template.', 'Antrenamentul a fost salvat ca șablon.'));
}

export async function removeWorkout(workout: Workout): Promise<boolean> {
  const yes = await ask({
    title: say('Delete the workout?', 'Ștergi antrenamentul?'),
    text: say(
      `“${workout.name}” and its records will be removed from your history.`,
      `„${workout.name}” și recordurile din el dispar din istoric.`,
    ),
    yes: say('Delete', 'Șterge'),
    bad: true,
  });
  if (!yes) return false;
  workouts.remove(workout.id);
  toast(say('Workout deleted.', 'Antrenamentul a fost șters.'), {
    label: say('Undo', 'Anulează'),
    run: () => workouts.put(workout),
  });
  return true;
}

function WorkoutDetail({ id, close, fresh }: { id: string; close: () => void; fresh: boolean }) {
  const all = workouts.use();
  const { units } = settings.use();
  const workout = all.find((one) => one.id === id);
  const records = useMemo(() => workoutRecords().get(id), [id, all]);
  if (!workout) return null;
  const broken = recordCount(id);
  const day = dayOf(workout.start);

  return (
    <Screen
      title={fresh ? say('Workout saved', 'Antrenament salvat') : workout.name}
      back={close}
      backIcon={fresh ? 'close' : 'arrow_back'}
      actions={
        <IconButton
          icon="more_vert"
          label={say('Options', 'Opțiuni')}
          onClick={() =>
            openMenu(workout.name, [
              {
                icon: 'play_arrow',
                label: say('Do it again', 'Fă-l din nou'),
                run: () => beginWorkout(workout),
              },
              { icon: 'edit', label: say('Edit', 'Schimbă'), run: () => openWorkoutEditor(id) },
              {
                icon: 'content_copy',
                label: say('Save as template', 'Salvează ca șablon'),
                run: () => saveAsTemplate(workout),
              },
              {
                icon: 'delete',
                label: say('Delete', 'Șterge'),
                bad: true,
                run: async () => {
                  if (await removeWorkout(workout)) close();
                },
              },
            ])
          }
        />
      }
    >
      <p className="note">
        {fresh && <b className="ink">{workout.name}. </b>}
        {formatDay(day)}, {formatTime(workout.start)}
      </p>
      <dl className="facts">
        <div>
          <dt>{say('Duration', 'Durată')}</dt>
          <dd>{formatDuration((workout.end - workout.start) / 1000)}</dd>
        </div>
        <div>
          <dt>{say('Volume', 'Volum')}</dt>
          <dd>{volumeText(workout, units)}</dd>
        </div>
        <div>
          <dt>{say('Records', 'Recorduri')}</dt>
          <dd>{broken || '–'}</dd>
        </div>
      </dl>
      {workout.note && <p className="item-note">{workout.note}</p>}
      {workout.items.map((item) => {
        const exercise = exerciseOf(item.exerciseId);
        return (
          <section key={item.id} className="done-item">
            <button
              type="button"
              className="row exercise"
              onClick={() => openExercise(item.exerciseId)}
            >
              <Thumb exercise={exercise} />
              <b className="grow">{exercise.name}</b>
            </button>
            {item.note && <p className="item-note">{item.note}</p>}
            <ol>
              {item.sets.map((set, at) => {
                const max =
                  exercise.tracking === 'weight' && set.kind !== 'warmup'
                    ? oneRepMax(set.kg ?? 0, set.reps ?? 0)
                    : 0;
                return (
                  <li key={set.id}>
                    <span className={`set-mark ${set.kind}`}>{setMark(item.sets, at)}</span>
                    <span className="grow done-set">
                      {setText(set, exercise.tracking, units)}
                      {set.rpe && <span className="soft"> · RPE {formatNumber(set.rpe)}</span>}
                      {records?.get(set.id)?.map((kind) => (
                        <span key={kind} className="medal">
                          <Icon name="trophy" size={14} />
                          {RECORD_SHORT[kind]}
                        </span>
                      ))}
                    </span>
                    {max > 0 && (
                      <span className="soft small">1RM {formatShort(toUnits(max, units))}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </Screen>
  );
}

const openWorkoutEditor = (id: string) =>
  openPage((close) => <EditWorkout id={id} close={close} />, `edit ${id}`);

function EditWorkout({ id, close }: { id: string; close: () => void }) {
  const workout = workouts.use().find((one) => one.id === id);
  if (!workout) return null;
  const save = (change: Partial<Workout>) => {
    const now = workouts.find(id);
    if (now) workouts.put({ ...now, ...change });
  };
  const minutes = Math.round((workout.end - workout.start) / 60_000);
  return (
    <Screen
      title={say('Edit workout', 'Schimbă antrenamentul')}
      back={close}
      large={false}
      className="workout"
      actions={
        <button type="button" className="text-button" onClick={close}>
          {say('Done', 'Gata')}
        </button>
      }
    >
      <div className="workout-head">
        <button
          type="button"
          className="workout-name"
          onClick={() =>
            openSheet((shut) => (
              <NoteSheet
                close={shut}
                title={say('Workout name', 'Numele antrenamentului')}
                label={say('Name', 'Nume')}
                lines={false}
                value={workout.name}
                save={(name) => name.trim() && save({ name: name.trim().slice(0, 80) })}
              />
            ))
          }
        >
          <span className="clip">{workout.name}</span>
          <Icon name="edit" size={20} />
        </button>
      </div>
      <div className="fields">
        <label className="field">
          <span>{say('Started', 'A început')}</span>
          <span className="input">
            <input
              type="datetime-local"
              value={`${dayOf(workout.start)}T${clockOf(workout.start)}`}
              max={`${dayOf(Date.now())}T23:59`}
              onChange={(event) => {
                const start = new Date(event.target.value).getTime();
                if (start) save({ start, end: start + workout.end - workout.start });
              }}
            />
          </span>
        </label>
        <NumberField
          label={say('Duration', 'Durată')}
          unit="min"
          whole
          value={minutes}
          onChange={(value) => value && save({ end: workout.start + value * 60_000 })}
        />
      </div>
      <WorkoutEditor
        items={workout.items}
        before={workout.start}
        update={(change) => {
          const now = workouts.find(id);
          if (!now) return;
          // A set with numbers was done; an empty one waits to be filled in.
          const items = change(now.items).map((item) => ({
            ...item,
            sets: item.sets.map((set) => ({
              ...set,
              done: isFilled(set, trackingOf(item.exerciseId)),
            })),
          }));
          workouts.put({ ...now, items });
        }}
      />
      <p className="note small">
        {count(workout.items.length, say('exercise', 'exercițiu'), say('exercises', 'exerciții'))}.{' '}
        {say('Saved automatically.', 'Se salvează singur.')}
      </p>
    </Screen>
  );
}

const clockOf = (at: number) => {
  const date = new Date(at);
  return [date.getHours(), date.getMinutes()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
};
