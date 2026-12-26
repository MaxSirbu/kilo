import { useCallback, useEffect, useState } from 'react';
import { copyItems, shapeChanged } from '../core/editing.ts';
import { count, formatClock } from '../core/format.ts';
import { say } from '../core/language.ts';
import type { RecordKind } from '../core/lifting.ts';
import type { Template, Workout } from '../core/types.ts';
import { exerciseOf } from '../data/library.ts';
import {
  change,
  changeItems,
  discard,
  finish,
  moveRest,
  start,
  stopRest,
  tick,
} from '../data/session.ts';
import { active, settings, templates } from '../data/store.ts';
import { isPhone, tapFirm, tapWrong } from '../native/phone.ts';
import { Icon } from '../ui/Icon.tsx';
import { ask, closeAll, openRise, openSheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, useNow } from '../ui/parts.tsx';
import { chime } from '../ui/sound.ts';
import { RECORD_SHORT } from './labels.ts';
import { openWorkoutDetail } from './WorkoutDetail.tsx';
import { WorkoutEditor } from './WorkoutEditor.tsx';
import { NoteSheet } from './WorkoutSheets.tsx';

export const openWorkout = () => openRise((close) => <WorkoutPage close={close} />, 'workout');

/** Begins a workout, after asking what to do with one that is not finished. */
export async function beginWorkout(from?: Template | Workout) {
  if (active.get()) {
    const replace = await ask({
      title: say('A workout is already in progress', 'Ai deja un antrenament în curs'),
      text: say(
        'If you start another one, the sets ticked in the current one are lost.',
        'Dacă începi altul, seriile bifate în cel de acum se pierd.',
      ),
      yes: say('Discard the old one', 'Renunță la cel vechi'),
      no: say('Resume it', 'Continuă-l'),
      bad: true,
    });
    if (!replace) return openWorkout();
  }
  closeAll();
  start(from);
  openWorkout();
}

/** The clock of the workout. It is its own part, so the whole page is not drawn every second. */
function Elapsed({ from }: { from: number }) {
  const now = useNow();
  return <time>{formatClock((now - from) / 1000)}</time>;
}

function RestLeft({ until }: { until: number }) {
  const now = useNow();
  return <time>{formatClock(Math.ceil(Math.max(0, until - now) / 1000))}</time>;
}

function RestBar() {
  const rest = active.use()?.rest;
  const now = useNow(Boolean(rest));
  if (!rest) return null;
  const left = Math.max(0, rest.until - now);
  const part = left / Math.max(1, rest.until - rest.from);
  return (
    <div className="rest" role="timer" aria-label={say('Rest', 'Pauză')}>
      <i style={{ transform: `scaleX(${Math.min(1, part)})` }} />
      <button
        type="button"
        onClick={() => moveRest(-15)}
        aria-label={say('15 seconds less', 'Cu 15 secunde mai puțin')}
      >
        −15
      </button>
      <b>{formatClock(Math.ceil(left / 1000))}</b>
      <button
        type="button"
        onClick={() => moveRest(15)}
        aria-label={say('15 seconds more', 'Cu 15 secunde mai mult')}
      >
        +15
      </button>
      <button type="button" onClick={stopRest}>
        {say('Skip', 'Sari')}
      </button>
    </div>
  );
}

/** In the bar of the workout: the rest while there is one, otherwise the time passed. */
function BarClock({ from }: { from: number }) {
  const rest = active.use()?.rest;
  return (
    <span className={rest ? 'bar-clock resting' : 'bar-clock'}>
      <Icon name={rest ? 'timer' : 'schedule'} size={20} />
      {rest ? <RestLeft until={rest.until} /> : <Elapsed from={from} />}
    </span>
  );
}

/** Ends the rest at its time, on whatever screen the person is. */
export function RestWatcher() {
  const until = active.use()?.rest?.until;
  useEffect(() => {
    if (!until) return;
    const end = () => {
      const late = Date.now() - until;
      stopRest();
      // On the phone the alarm rings by itself, with the app closed too.
      if (!isPhone && late < 5000 && settings.get().sound) chime();
    };
    const timer = setTimeout(end, Math.max(0, until - Date.now()));
    return () => clearTimeout(timer);
  }, [until]);
  return null;
}

/** The workout in progress, small, above the tabs. */
export function MiniWorkout() {
  const workout = active.use();
  if (!workout) return null;
  const sets = workout.items.flatMap((item) => item.sets);
  return (
    <div className="mini">
      <button type="button" className="mini-open" onClick={openWorkout}>
        <Icon name="fitness_center" size={22} />
        <span className="grow">
          <b className="clip">{workout.name}</b>
          <small>
            {sets.filter((set) => set.done).length} {say('of', 'din')}{' '}
            {count(sets.length, say('set', 'serie'), say('sets', 'serii'))}
          </small>
        </span>
        {workout.rest ? <MiniRest /> : <Elapsed from={workout.start} />}
      </button>
    </div>
  );
}

function MiniRest() {
  const rest = active.use()?.rest;
  if (!rest) return null;
  return (
    <span className="mini-rest">
      <Icon name="timer" size={18} />
      <RestLeft until={rest.until} />
    </span>
  );
}

async function askFinish(records: number) {
  const workout = active.get();
  if (!workout) return;
  const sets = workout.items.flatMap((item) => item.sets);
  const done = sets.filter((set) => set.done).length;
  if (done === 0) {
    const leave = await ask({
      title: say('No sets ticked', 'Nicio serie bifată'),
      text: say(
        'A workout without sets is not saved. Discard it?',
        'Un antrenament fără serii nu se salvează. Renunți la el?',
      ),
      yes: say('Discard it', 'Renunță la el'),
      no: say('Back', 'Înapoi'),
      bad: true,
    });
    if (leave) {
      discard();
      closeAll();
    }
    return;
  }
  const left = sets.length - done;
  if (left > 0) {
    const go = await ask({
      title: say('Finish the workout?', 'Termini antrenamentul?'),
      text: `${count(left, say('unticked set will not be saved', 'serie nebifată nu se salvează'), say('unticked sets will not be saved', 'serii nebifate nu se salvează'))}.`,
      yes: say('Finish', 'Termină'),
      no: say('Back', 'Înapoi'),
    });
    if (!go) return;
  }
  const template = templates.find(workout.templateId);
  const saved = finish();
  if (!saved) return;
  tapFirm();
  closeAll();
  openWorkoutDetail(saved.id, true);
  if (records)
    toast(count(records, say('new record', 'record nou'), say('new records', 'recorduri noi')));
  // What was only skipped today stays in the plan, so the whole list is compared.
  if (template && shapeChanged(template, workout.items)) {
    const update = await ask({
      title: say('Update the template?', 'Actualizezi șablonul?'),
      text: say(
        `You did other exercises or another number of sets than in “${template.name}”.`,
        `Ai făcut alte exerciții sau alt număr de serii decât în „${template.name}”.`,
      ),
      yes: say('Update', 'Actualizează'),
      no: say('Leave it as it is', 'Lasă-l așa'),
    });
    if (update) {
      templates.put({ ...template, items: copyItems(workout.items), usedAt: saved.end });
    }
  }
}

function WorkoutPage({ close }: { close: () => void }) {
  const workout = active.use();
  // Which sets of this workout are records now. A set taken back leaves the list.
  const [broken, setBroken] = useState<ReadonlyMap<string, RecordKind[]>>(new Map());

  const onTick = useCallback((itemId: string, setId: string) => {
    const result = tick(itemId, setId);
    if (!result.filled) {
      tapWrong();
      toast(
        say(
          'Enter the weight and reps of the set first.',
          'Scrie întâi greutatea și repetările seriei.',
        ),
      );
      return false;
    }
    if (result.done) tapFirm();
    setBroken((old) => {
      const next = new Map(old);
      next.delete(setId);
      if (result.records.length) next.set(setId, result.records);
      return next;
    });
    if (result.records.length) {
      const item = active.get()?.items.find((one) => one.id === itemId);
      const names = result.records.map((kind) => RECORD_SHORT[kind]).join(', ');
      if (item)
        toast(`${say('Record in', 'Record la')} ${exerciseOf(item.exerciseId).name}: ${names}`);
    }
    return true;
  }, []);

  if (!workout) return null;
  const nothing = workout.items.length === 0;

  const leave = async () => {
    const yes = await ask({
      title: say('Discard the workout?', 'Renunți la antrenament?'),
      text: say('Everything you logged in it will be deleted.', 'Tot ce ai notat în el se șterge.'),
      yes: say('Discard', 'Renunță'),
      no: say('Keep going', 'Continuă'),
      bad: true,
    });
    if (!yes) return;
    discard();
    closeAll();
  };

  return (
    <Screen
      title={workout.name}
      large={false}
      back={close}
      backIcon="keyboard_arrow_down"
      className="workout"
      actions={
        <button
          type="button"
          className="button finish"
          onClick={() => askFinish([...broken.values()].length)}
        >
          {say('Finish', 'Termină')}
        </button>
      }
      barTitle={<BarClock from={workout.start} />}
      foot={<RestBar />}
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
                save={(name) =>
                  name.trim() && change((now) => ({ ...now, name: name.trim().slice(0, 80) }))
                }
              />
            ))
          }
        >
          <span className="clip">{workout.name}</span>
          <Icon name="edit" size={20} />
        </button>
        <button
          type="button"
          className="workout-note"
          onClick={() =>
            openSheet((shut) => (
              <NoteSheet
                close={shut}
                title={say('Workout note', 'Nota antrenamentului')}
                value={workout.note ?? ''}
                save={(note) => change((now) => ({ ...now, note: note.trim() || undefined }))}
              />
            ))
          }
        >
          {workout.note || say('Add a note', 'Adaugă o notă')}
        </button>
      </div>
      {nothing && (
        <Empty
          title={say('Ready to start', 'Gata de start')}
          text={say(
            'Add your first exercise. The clock is already running.',
            'Adaugă primul exercițiu. Timpul merge deja.',
          )}
        />
      )}
      <WorkoutEditor
        items={workout.items}
        update={changeItems}
        live
        before={workout.start}
        broken={new Set(broken.keys())}
        onTick={onTick}
      >
        <button type="button" className="button bad wide" onClick={leave}>
          {say('Discard workout', 'Renunță la antrenament')}
        </button>
      </WorkoutEditor>
    </Screen>
  );
}
