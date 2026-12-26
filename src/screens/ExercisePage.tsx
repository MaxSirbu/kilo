import { useMemo, useState } from 'react';
import { dayOf } from '../core/dates.ts';
import {
  formatClock,
  formatDayShort,
  formatDayYear,
  formatNumber,
  formatShort,
  formatWeight,
  toUnits,
} from '../core/format.ts';
import { say, texts } from '../core/language.ts';
import {
  measure,
  oneRepMax,
  RECORDS,
  type RecordKind,
  setMark,
  volumeOf,
} from '../core/lifting.ts';
import type { Exercise, Workout, WorkoutItem } from '../core/types.ts';
import { EQUIPMENT, MUSCLES, stepsOf } from '../data/exercises.ts';
import { exerciseOf, noteOf, recordsFrom, restOf } from '../data/library.ts';
import {
  active,
  exerciseSettings,
  exercises,
  settings,
  templates,
  workouts,
} from '../data/store.ts';
import { LineChart } from '../ui/Charts.tsx';
import { BodyMap, Movement } from '../ui/Figure.tsx';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { ask, openMenu, openPage, openSheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, Segments } from '../ui/parts.tsx';
import { editExercise } from './ExercisesScreen.tsx';
import { RECORD_NAMES, recordText, setText } from './labels.ts';
import { openWorkoutDetail } from './WorkoutDetail.tsx';
import { NoteSheet, RestSheet } from './WorkoutSheets.tsx';

export function openExercise(id: string) {
  openPage((close) => <ExercisePage id={id} close={close} />, `exercise ${id}`);
}

type Tab = 'about' | 'history' | 'charts' | 'records';

const TABS = () =>
  [
    ['about', say('About', 'Despre')],
    ['history', say('History', 'Istoric')],
    ['charts', say('Charts', 'Grafice')],
    ['records', say('Records', 'Recorduri')],
  ] as const;

interface Session {
  workout: Workout;
  item: WorkoutItem;
}

function useSessions(id: string): Session[] {
  const all = workouts.use();
  return useMemo(
    () =>
      all.flatMap((workout) =>
        workout.items.filter((item) => item.exerciseId === id).map((item) => ({ workout, item })),
      ),
    [all, id],
  );
}

function ExercisePage({ id, close }: { id: string; close: () => void }) {
  exercises.use();
  const exercise = exerciseOf(id);
  const [tab, setTab] = useState<Tab>('about');
  const sessions = useSessions(id);

  const remove = async () => {
    const inUse =
      sessions.length > 0 ||
      active.get()?.items.some((item) => item.exerciseId === id) ||
      templates.get().some((template) => template.items.some((item) => item.exerciseId === id));
    if (inUse) {
      toast(
        say(
          'This exercise is used in workouts or templates, so it cannot be deleted.',
          'Exercițiul apare în antrenamente sau șabloane, deci nu poate fi șters.',
        ),
      );
      return;
    }
    const yes = await ask({
      title: say('Delete the exercise?', 'Ștergi exercițiul?'),
      text: say(
        `“${exercise.name}” will be removed from the list.`,
        `„${exercise.name}” dispare din listă.`,
      ),
      yes: say('Delete', 'Șterge'),
      bad: true,
    });
    if (!yes) return;
    exercises.remove(id);
    close();
  };

  return (
    <Screen
      title={exercise.name}
      back={close}
      large={false}
      actions={
        exercise.custom && (
          <IconButton
            icon="more_vert"
            label={say('Options', 'Opțiuni')}
            onClick={() =>
              openMenu(exercise.name, [
                { icon: 'edit', label: say('Edit', 'Schimbă'), run: () => editExercise(exercise) },
                { icon: 'delete', label: say('Delete', 'Șterge'), bad: true, run: remove },
              ])
            }
          />
        )
      }
      head={
        <Segments
          label={say('What is shown', 'Ce se vede')}
          value={tab}
          options={TABS()}
          onChange={setTab}
        />
      }
    >
      {tab === 'about' && <About exercise={exercise} />}
      {tab === 'history' && <Sessions exercise={exercise} sessions={sessions} />}
      {tab === 'charts' && <Progress exercise={exercise} sessions={sessions} />}
      {tab === 'records' && <Records exercise={exercise} sessions={sessions} />}
    </Screen>
  );
}

function About({ exercise }: { exercise: Exercise }) {
  exerciseSettings.use();
  const { muscle, also } = exercise;
  const steps = stepsOf(exercise);
  const note = noteOf(exercise.id);
  const rest = restOf(exercise.id);
  const keep = (change: { note?: string; rest?: number }) =>
    exerciseSettings.put({ ...exerciseSettings.find(exercise.id), id: exercise.id, ...change });
  return (
    <>
      <Movement exercise={exercise} />
      <div className="worked">
        {muscle !== 'cardio' && <BodyMap main={muscle} also={also} />}
        <dl>
          <div>
            <dt>
              <i className="key main" />
              {say('Main', 'Principal')}
            </dt>
            <dd>{MUSCLES[muscle]}</dd>
          </div>
          {also.length > 0 && (
            <div>
              <dt>
                <i className="key also" />
                {say('Also works', 'Ajută și')}
              </dt>
              <dd>{also.map((one) => MUSCLES[one]).join(', ')}</dd>
            </div>
          )}
          <div>
            <dt>{say('Equipment', 'Echipament')}</dt>
            <dd>{EQUIPMENT[exercise.equipment]}</dd>
          </div>
        </dl>
      </div>
      {steps.length > 0 && (
        <>
          <h2 className="heading">{say('How to do it', 'Cum se face')}</h2>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}
      <h2 className="heading">{say('Your settings', 'Ale tale')}</h2>
      <div className="lines">
        <button
          type="button"
          className="row"
          onClick={() =>
            openSheet((close) => (
              <RestSheet close={close} value={rest} save={(value) => keep({ rest: value })} />
            ))
          }
        >
          <Icon name="timer" />
          <span className="grow">{say('Rest between sets', 'Pauza dintre serii')}</span>
          <span className="end">{rest ? formatClock(rest) : say('None', 'Fără')}</span>
        </button>
        <button
          type="button"
          className="row"
          onClick={() =>
            openSheet((close) => (
              <NoteSheet
                close={close}
                title={say('Pinned note', 'Notă fixă')}
                label={say(
                  'Shown in every workout with this exercise',
                  'Apare la fiecare antrenament cu acest exercițiu',
                )}
                value={note ?? ''}
                save={(text) => keep({ note: text.trim() || undefined })}
              />
            ))
          }
        >
          <Icon name="sticky_note_2" />
          <span className="grow">
            {say('Pinned note', 'Notă fixă')}
            <small className="clip">
              {note ??
                say('For example, the height of the seat', 'De exemplu, înălțimea scaunului')}
            </small>
          </span>
        </button>
      </div>
    </>
  );
}

function NoSessions() {
  return (
    <Empty
      title={say('Not done yet', 'Încă nu l-ai făcut')}
      text={say(
        'After your first workout with this exercise, your sets and progress appear here.',
        'După primul antrenament cu acest exercițiu, aici apar seriile și progresul.',
      )}
    />
  );
}

function Sessions({ exercise, sessions }: { exercise: Exercise; sessions: Session[] }) {
  const { units } = settings.use();
  if (sessions.length === 0) return <NoSessions />;
  return [...sessions].reverse().map(({ workout, item }) => (
    <button
      key={`${workout.id} ${item.id}`}
      type="button"
      className="card session"
      onClick={() => openWorkoutDetail(workout.id)}
    >
      <b>{workout.name}</b>
      <span className="soft small">{formatDayYear(dayOf(workout.start))}</span>
      <span className="session-sets">
        {item.sets.map((set, at) => (
          <span key={set.id}>
            <i className={`set-mark small ${set.kind}`}>{setMark(item.sets, at)}</i>
            {setText(set, exercise.tracking, units)}
            {set.rpe && <span className="soft"> · RPE {formatNumber(set.rpe)}</span>}
          </span>
        ))}
      </span>
    </button>
  ));
}

const CHARTS: Partial<Record<RecordKind, string>> = texts({
  max: ['Estimated 1RM', '1RM estimat'],
  weight: ['Heaviest set', 'Cea mai grea serie'],
  reps: ['Most reps', 'Cele mai multe repetări'],
  time: ['Longest time', 'Cel mai lung timp'],
  distance: ['Distance', 'Distanța'],
});

function Progress({ exercise, sessions }: { exercise: Exercise; sessions: Session[] }) {
  const { units } = settings.use();
  if (sessions.length === 0) return <NoSessions />;
  const working = sessions.map(({ workout, item }) => ({
    label: formatDayShort(dayOf(workout.start)),
    sets: item.sets.filter((set) => set.kind !== 'warmup'),
  }));
  const kinds = RECORDS[exercise.tracking].filter((kind) => CHARTS[kind]);
  const lifted = working
    .map(({ label, sets }) => ({
      label,
      value: sets.reduce((total, set) => total + volumeOf(set, exercise.tracking), 0),
    }))
    .filter((point) => point.value > 0);
  return (
    <>
      {kinds.map((kind) => {
        const points = working
          .map(({ label, sets }) => ({
            label,
            value: Math.max(0, ...sets.map((set) => measure(set, kind))),
          }))
          .filter((point) => point.value > 0);
        if (points.length === 0) return null;
        return (
          <section key={kind}>
            <h2 className="heading">{CHARTS[kind]}</h2>
            <LineChart
              title={say(
                `${CHARTS[kind]} in each workout`,
                `${CHARTS[kind]} la fiecare antrenament`,
              )}
              points={points}
              format={(value) => recordText(kind, value, units)}
              axis={(value) => axisText(kind, value, units)}
            />
          </section>
        );
      })}
      {lifted.length > 0 && (
        <section>
          <h2 className="heading">{say('Workout volume', 'Volumul antrenamentului')}</h2>
          <LineChart
            title={say(
              'Weight lifted in each workout',
              'Kilogramele ridicate la fiecare antrenament',
            )}
            points={lifted}
            format={(value) => recordText('volume', value, units)}
            axis={(value) => axisText('volume', value, units)}
          />
        </section>
      )}
    </>
  );
}

function axisText(kind: RecordKind, value: number, units: 'kg' | 'lb'): string {
  if (kind === 'time') return formatClock(value);
  if (kind === 'reps' || kind === 'distance') return formatShort(value);
  const shown = toUnits(value, units);
  return shown >= 10_000 ? `${formatShort(shown / 1000)}k` : formatShort(shown);
}

function Records({ exercise, sessions }: { exercise: Exercise; sessions: Session[] }) {
  const { units } = settings.use();
  const best = useMemo(
    () => (sessions.length ? recordsFrom(exercise.id) : {}),
    [sessions, exercise.id],
  );
  const byReps = useMemo(() => {
    const found = new Map<number, { kg: number; at: number }>();
    if (exercise.tracking !== 'weight') return [];
    for (const { workout, item } of sessions) {
      for (const set of item.sets) {
        if (set.kind === 'warmup' || !set.kg || !set.reps || set.reps > 12) continue;
        if (set.kg > (found.get(set.reps)?.kg ?? 0)) {
          found.set(set.reps, { kg: set.kg, at: workout.start });
        }
      }
    }
    return [...found].sort((a, b) => a[0] - b[0]);
  }, [sessions, exercise.tracking]);
  if (sessions.length === 0) return <NoSessions />;
  return (
    <>
      <div className="lines">
        {RECORDS[exercise.tracking].map((kind) => {
          const record = best[kind];
          if (!record) return null;
          return (
            <button
              key={kind}
              type="button"
              className="row"
              onClick={() => openWorkoutDetail(record.workoutId)}
            >
              <span className="grow">
                {RECORD_NAMES[kind]}
                <small>
                  {setText(record.set, exercise.tracking, units)}, {formatDayYear(dayOf(record.at))}
                </small>
              </span>
              <b>{recordText(kind, record.value, units)}</b>
            </button>
          );
        })}
      </div>
      {byReps.length > 0 && (
        <>
          <h2 className="heading">{say('Best by reps', 'Cel mai bun pe repetări')}</h2>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{say('Reps', 'Rep.')}</th>
                <th scope="col">{say('Weight', 'Greutate')}</th>
                <th scope="col">{say('Estimated 1RM', '1RM estimat')}</th>
                <th scope="col">{say('Date', 'Data')}</th>
              </tr>
            </thead>
            <tbody>
              {byReps.map(([reps, { kg, at }]) => (
                <tr key={reps}>
                  <td>{reps}</td>
                  <td>{formatWeight(kg, units)}</td>
                  <td>{formatShort(toUnits(oneRepMax(kg, reps), units))}</td>
                  <td>{formatDayShort(dayOf(at))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
