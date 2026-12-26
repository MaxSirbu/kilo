import { useDeferredValue, useMemo, useState } from 'react';
import { dayOf } from '../core/dates.ts';
import { count, formatDayShort } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { search } from '../core/search.ts';
import type { Equipment, Exercise, Muscle, Tracking } from '../core/types.ts';
import { EQUIPMENT, MUSCLES, TRACKING, wordsOf } from '../data/exercises.ts';
import { allExercises } from '../data/library.ts';
import { exercises, workouts } from '../data/store.ts';
import { Thumb } from '../ui/Figure.tsx';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openRise, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, SearchField, TextField } from '../ui/parts.tsx';
import { openExercise } from './ExercisePage.tsx';

function usage(list: ReturnType<typeof workouts.get>) {
  const found = new Map<string, { times: number; last: number }>();
  for (const workout of list) {
    for (const id of new Set(workout.items.map((item) => item.exerciseId))) {
      found.set(id, { times: (found.get(id)?.times ?? 0) + 1, last: workout.start });
    }
  }
  return found;
}

function ChoiceSheet<T extends string>({
  title,
  options,
  value,
  save,
  close,
}: {
  title: string;
  options: Record<T, string>;
  value: T | undefined;
  save: (value: T | undefined) => void;
  close: () => void;
}) {
  return (
    <Sheet title={title} close={close}>
      <div className="chips wrap">
        {(Object.keys(options) as T[]).map((key) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-pressed={key === value}
            onClick={() => {
              save(key === value ? undefined : key);
              close();
            }}
          >
            {options[key]}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/** The search, the filters and the rows, for the tab and for choosing. */
function useExerciseList(onPress: (exercise: Exercise) => void, chosen?: readonly string[]) {
  const all = allExercises.use();
  const history = workouts.use();
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<Muscle>();
  const [equipment, setEquipment] = useState<Equipment>();
  const asked = useDeferredValue(query);
  const used = useMemo(() => usage(history), [history]);

  const found = useMemo(() => {
    const filtered = all.filter(
      (exercise) =>
        (!muscle || exercise.muscle === muscle) && (!equipment || exercise.equipment === equipment),
    );
    return search(asked, filtered, (exercise) => [exercise.name, wordsOf(exercise)]);
  }, [all, asked, muscle, equipment]);

  const plainList = !asked.trim() && !muscle && !equipment;
  const recent = useMemo(
    () =>
      plainList && chosen
        ? all
            .filter((exercise) => used.has(exercise.id))
            .sort((a, b) => (used.get(b.id)?.last ?? 0) - (used.get(a.id)?.last ?? 0))
            .slice(0, 8)
        : [],
    [all, used, plainList, chosen],
  );

  const row = (exercise: Exercise) => {
    const times = used.get(exercise.id);
    const here = chosen?.includes(exercise.id);
    return (
      <li key={exercise.id}>
        <button
          type="button"
          className={here ? 'row exercise chosen' : 'row exercise'}
          aria-pressed={chosen ? here : undefined}
          onClick={() => onPress(exercise)}
        >
          <Thumb exercise={exercise} />
          <span className="grow">
            <span className="exercise-name">{exercise.name}</span>
            <small>
              {MUSCLES[exercise.muscle]}
              {times &&
                ` · ${count(times.times, say('time', 'dată'), say('times', 'ori'))}, ${say('last on', 'ultima pe')} ${formatDayShort(dayOf(times.last))}`}
            </small>
          </span>
          {here && <Icon name="check" />}
        </button>
      </li>
    );
  };

  const head = (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        label={say('Search for an exercise', 'Caută un exercițiu')}
      />
      <div className="chips filters">
        <button
          type="button"
          className="chip"
          aria-pressed={Boolean(muscle)}
          onClick={() =>
            openSheet((close) => (
              <ChoiceSheet
                title={say('Muscle', 'Mușchi')}
                options={MUSCLES}
                value={muscle}
                save={setMuscle}
                close={close}
              />
            ))
          }
        >
          {muscle ? MUSCLES[muscle] : say('Any muscle', 'Orice mușchi')}
          <Icon name="keyboard_arrow_down" size={20} />
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={Boolean(equipment)}
          onClick={() =>
            openSheet((close) => (
              <ChoiceSheet
                title={say('Equipment', 'Echipament')}
                options={EQUIPMENT}
                value={equipment}
                save={setEquipment}
                close={close}
              />
            ))
          }
        >
          {equipment ? EQUIPMENT[equipment] : say('Any equipment', 'Orice echipament')}
          <Icon name="keyboard_arrow_down" size={20} />
        </button>
      </div>
    </>
  );

  const list = (
    <>
      {recent.length > 0 && (
        <>
          <h2 className="list-head">{say('Recent', 'Recente')}</h2>
          <ul>{recent.map(row)}</ul>
          <h2 className="list-head">{say('All', 'Toate')}</h2>
        </>
      )}
      <ul>{found.map(row)}</ul>
      {found.length === 0 && (
        <Empty
          title={say('No exercise found', 'Nu am găsit exercițiul')}
          text={say(
            'Try another word or add your own exercise.',
            'Încearcă alt cuvânt sau adaugă exercițiul tău.',
          )}
        >
          <button
            type="button"
            className="button quiet"
            onClick={() => editExercise(undefined, query)}
          >
            {say('Add an exercise', 'Adaugă un exercițiu')}
          </button>
        </Empty>
      )}
    </>
  );
  return { head, list };
}

export function ExercisesScreen() {
  const { head, list } = useExerciseList((exercise) => openExercise(exercise.id));
  return (
    <Screen
      title={say('Exercises', 'Exerciții')}
      large={false}
      className="exercises"
      actions={
        <IconButton
          icon="add"
          label={say('New exercise', 'Exercițiu nou')}
          onClick={() => editExercise()}
          accent
        />
      }
      head={head}
    >
      {list}
    </Screen>
  );
}

function PickPage({
  close,
  done,
  one,
}: {
  close: () => void;
  done: (ids: string[]) => void;
  one: boolean;
}) {
  const [chosen, setChosen] = useState<string[]>([]);
  const { head, list } = useExerciseList((exercise) => {
    if (one) {
      done([exercise.id]);
      close();
      return;
    }
    setChosen((now) =>
      now.includes(exercise.id) ? now.filter((id) => id !== exercise.id) : [...now, exercise.id],
    );
  }, chosen);
  return (
    <Screen
      title={
        one
          ? say('Choose an exercise', 'Alege un exercițiu')
          : say('Add exercises', 'Adaugă exerciții')
      }
      large={false}
      back={close}
      backIcon="close"
      className="exercises"
      actions={
        <IconButton
          icon="add"
          label={say('New exercise', 'Exercițiu nou')}
          onClick={() => editExercise()}
          accent
        />
      }
      head={head}
      foot={
        !one && (
          <div className="page-foot">
            <button
              type="button"
              className="button wide"
              disabled={chosen.length === 0}
              onClick={() => {
                done(chosen);
                close();
              }}
            >
              {chosen.length
                ? `${say('Add', 'Adaugă')} ${count(chosen.length, say('exercise', 'exercițiu'), say('exercises', 'exerciții'))}`
                : say('Add', 'Adaugă')}
            </button>
          </div>
        )
      }
    >
      {list}
    </Screen>
  );
}

export function pickExercises(done: (ids: string[]) => void, one = false) {
  openRise((close) => <PickPage close={close} done={done} one={one} />, 'pick');
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="choice">
      <legend className="soft small">{label}</legend>
      <div className="chips wrap">
        {(Object.keys(options) as T[]).map((key) => (
          <button
            key={key}
            type="button"
            className="chip"
            aria-pressed={key === value}
            onClick={() => onChange(key)}
          >
            {options[key]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ExerciseForm({
  old,
  name: typed = '',
  close,
}: {
  old?: Exercise;
  name?: string;
  close: () => void;
}) {
  const [name, setName] = useState(old?.name ?? typed);
  const [muscle, setMuscle] = useState<Muscle>(old?.muscle ?? 'chest');
  const [equipment, setEquipment] = useState<Equipment>(old?.equipment ?? 'barbell');
  const [tracking, setTracking] = useState<Tracking>(old?.tracking ?? 'weight');
  const clean = name.trim();
  const taken = allExercises
    .get()
    .some((other) => other.id !== old?.id && other.name.toLowerCase() === clean.toLowerCase());
  return (
    <Sheet
      title={
        old ? say('Edit exercise', 'Schimbă exercițiul') : say('New exercise', 'Exercițiu nou')
      }
      close={close}
      tall
    >
      <TextField label={say('Name', 'Nume')} value={name} onChange={setName} focus={!old} />
      {taken && (
        <p className="problem">
          {say(
            'You already have an exercise with this name.',
            'Ai deja un exercițiu cu numele acesta.',
          )}
        </p>
      )}
      <Choice
        label={say('Main muscle', 'Mușchiul principal')}
        options={MUSCLES}
        value={muscle}
        onChange={setMuscle}
      />
      <Choice
        label={say('Equipment', 'Echipament')}
        options={EQUIPMENT}
        value={equipment}
        onChange={setEquipment}
      />
      <Choice
        label={say('What you log for a set', 'Ce notezi la o serie')}
        options={TRACKING}
        value={tracking}
        onChange={setTracking}
      />
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          disabled={!clean || taken}
          onClick={() => {
            exercises.put({
              also: [],
              steps: [],
              words: '',
              ...old,
              id: old?.id ?? newId(),
              name: clean,
              muscle,
              equipment,
              tracking,
              custom: true,
            });
            toast(
              old
                ? say('Exercise updated.', 'Exercițiul a fost schimbat.')
                : say('Exercise added.', 'Exercițiul a fost adăugat.'),
            );
            close();
          }}
        >
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

export function editExercise(old?: Exercise, name?: string) {
  openSheet((close) => <ExerciseForm old={old} name={name} close={close} />);
}
