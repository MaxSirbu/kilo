import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addSet,
  changeItem,
  changeSet,
  emptySet,
  type Items,
  joinSuperset,
  leaveSuperset,
  removeItem,
  removeSet,
} from '../core/editing.ts';
import {
  decimalMark,
  formatClock,
  fromUnits,
  readClock,
  readNumber,
  toUnits,
} from '../core/format.ts';
import { say } from '../core/language.ts';
import { lastTime, warmupFor } from '../core/lifting.ts';
import type { SetEntry, WorkoutItem } from '../core/types.ts';
import { exerciseOf, noteOf, trackingOf } from '../data/library.ts';
import { makeItems, suggestion } from '../data/session.ts';
import { exerciseSettings, settings, workouts } from '../data/store.ts';
import { tapLight } from '../native/phone.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openMenu, openSheet, toast } from '../ui/layers.tsx';
import { openExercise } from './ExercisePage.tsx';
import { pickExercises } from './ExercisesScreen.tsx';
import { Keypad, PlateBar } from './Keypad.tsx';
import { COLUMNS, type Field, type Focus, SetTable } from './SetTable.tsx';
import {
  NoteSheet,
  OrderSheet,
  PlatesSheet,
  RestSheet,
  SetSheet,
  SupersetSheet,
} from './WorkoutSheets.tsx';

type Update = (change: (items: Items) => WorkoutItem[]) => void;

const NONE: ReadonlySet<string> = new Set();
const STEPS: Record<Field, number> = { kg: 2.5, reps: 1, sec: 5, km: 0.1 };

/** The exercises of a workout in progress, of a finished one, or of a template. */
/** Keeps the row being written above the keypad, which covers the bottom of the page. */
function keepInSight(editor: HTMLElement | null, setId: string) {
  const row = editor?.querySelector(`[data-set="${setId}"]`)?.getBoundingClientRect();
  const page = editor?.closest('.scroll');
  if (!row || !page) return;
  const keypad = editor?.querySelector<HTMLElement>('.keypad')?.offsetHeight ?? 0;
  const below = row.bottom + 12 - (window.innerHeight - keypad);
  const above = row.top - 12 - page.getBoundingClientRect().top;
  const by = below > 0 ? below : Math.min(0, above);
  if (by) page.scrollBy({ top: by, behavior: 'smooth' });
}

export function WorkoutEditor({
  items,
  update,
  live = false,
  before,
  broken = NONE,
  onTick,
  onTyping,
  children,
}: {
  items: Items;
  update: Update;
  live?: boolean;
  before?: number;
  broken?: ReadonlySet<string>;
  onTick?: (itemId: string, setId: string) => boolean;
  /** Told when the keypad opens and closes, because it needs room at the bottom. */
  onTyping?: (typing: boolean) => void;
  children?: ReactNode;
}) {
  const { units, bar } = settings.use();
  const [focus, setFocus] = useState<Focus>();
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef({ items, focus });
  latest.current = { items, focus };

  const item = items.find((one) => one.id === focus?.itemId);
  const at = item?.sets.findIndex((one) => one.id === focus?.setId) ?? -1;
  const set = item?.sets[at];
  const typing = Boolean(focus && set);

  useEffect(() => onTyping?.(typing), [typing, onTyping]);
  const place = focus && `${focus.setId} ${focus.field}`;
  useEffect(() => {
    if (place) keepInSight(box.current, place.split(' ')[0] ?? '');
  }, [place]);

  const write = (text: string) => {
    if (!focus || !item) return;
    setFocus({ ...focus, text });
    const { field } = focus;
    let value = field === 'sec' ? (text ? readClock(text) : undefined) : readNumber(text);
    if (field === 'kg' && value !== undefined) value = fromUnits(value, units);
    update((all) => changeSet(all, item.id, focus.setId, { [field]: value }));
  };

  const key = (pressed: string) => {
    if (!focus) return;
    const old = focus.field === 'sec' ? (focus.text ?? '').replace(/\D/g, '') : (focus.text ?? '');
    const mark = decimalMark();
    if (pressed === mark) {
      if (!old.includes(mark)) write(`${old || '0'}${mark}`);
      return;
    }
    if (focus.field === 'sec') {
      const digits = (old + pressed).replace(/^0+/, '').slice(-6);
      return write(digits);
    }
    const [whole = '', part] = (old + pressed).split(mark);
    if (whole.length > 4 || (part?.length ?? 0) > 2) return;
    write(old === '0' ? pressed : old + pressed);
  };

  const erase = () => {
    if (!focus || !set) return;
    // The first press after opening the field empties it, like selecting all.
    if (focus.text === undefined) return write('');
    write(focus.text.slice(0, -1));
  };

  const step = (direction: 1 | -1) => {
    if (!focus || !item || !set) return;
    const { field } = focus;
    const now = set[field] ?? suggestion(item, at, before)[field] ?? 0;
    const size = field === 'kg' && units === 'lb' ? 5 : STEPS[field];
    const shown = field === 'kg' ? toUnits(now, units) : now;
    const next = Math.max(0, Math.round((shown + direction * size) * 100) / 100);
    setFocus({ ...focus, text: undefined });
    update((all) =>
      changeSet(all, item.id, set.id, { [field]: field === 'kg' ? fromUnits(next, units) : next }),
    );
  };

  const fields = item ? COLUMNS[trackingOf(item.exerciseId)] : [];
  const isLastField = focus ? fields.indexOf(focus.field) === fields.length - 1 : false;

  const next = () => {
    if (!focus || !item || !set) return;
    const first = fields[0];
    if (!isLastField) {
      const field = fields[fields.indexOf(focus.field) + 1];
      if (field) setFocus({ itemId: item.id, setId: set.id, field });
      return;
    }
    if (live && !set.done && onTick && !onTick(item.id, set.id)) return;
    const after = item.sets[at + 1];
    // After a tick the person rests, so the keypad leaves room for the timer.
    if (live || !after || !first) setFocus(undefined);
    else setFocus({ itemId: item.id, setId: after.id, field: first });
  };

  const openField = useCallback((itemId: string, setId: string, field: Field) => {
    tapLight();
    setFocus({ itemId, setId, field });
  }, []);

  const removeWithUndo = useCallback(
    (itemId: string, setId?: string) => {
      const old = latest.current.items;
      update((all) => (setId ? removeSet(all, itemId, setId) : removeItem(all, itemId)));
      toast(
        setId
          ? say('Set deleted.', 'Seria a fost ștearsă.')
          : say('Exercise removed.', 'Exercițiul a fost scos.'),
        {
          label: say('Undo', 'Anulează'),
          run: () => update(() => [...old]),
        },
      );
    },
    [update],
  );

  return (
    <div ref={box} className={typing ? 'editor typing' : 'editor'}>
      {items.map((one) => (
        <ItemBlock
          key={one.id}
          item={one}
          items={items}
          update={update}
          live={live}
          before={before}
          broken={broken}
          focus={focus?.itemId === one.id ? focus : undefined}
          openField={openField}
          onTick={onTick}
          remove={removeWithUndo}
        />
      ))}
      <div className="editor-foot">
        <button
          type="button"
          className="button quiet wide"
          onClick={() => {
            setFocus(undefined);
            pickExercises((ids) => update((all) => [...all, ...makeItems(ids)]));
          }}
        >
          <Icon name="add" />
          {say('Add exercises', 'Adaugă exerciții')}
        </button>
        {children}
      </div>
      {focus && item && set && (
        <Keypad
          comma={focus.field === 'kg' || focus.field === 'km' ? decimalMark() : null}
          onKey={key}
          onDelete={erase}
          onStep={step}
          onNext={next}
          onHide={() => setFocus(undefined)}
          next={
            isLastField && live && !set.done ? (
              <>
                <Icon name="check" size={22} />
                {say('Done', 'Gata')}
              </>
            ) : (
              say('Next', 'Înainte')
            )
          }
        >
          {focus.field === 'kg' && exerciseOf(item.exerciseId).equipment === 'barbell' && (
            <PlateBar
              kg={set.kg ?? suggestion(item, at, before).kg ?? bar}
              units={units}
              onSetup={() => openSheet((close) => <PlatesSheet close={close} />)}
            />
          )}
        </Keypad>
      )}
    </div>
  );
}

function ItemBlock({
  item,
  items,
  update,
  live,
  before,
  broken,
  focus,
  openField,
  onTick,
  remove,
}: {
  item: WorkoutItem;
  items: Items;
  update: Update;
  live: boolean;
  before?: number;
  broken: ReadonlySet<string>;
  focus?: Focus;
  openField: (itemId: string, setId: string, field: Field) => void;
  onTick?: (itemId: string, setId: string) => boolean;
  remove: (itemId: string, setId?: string) => void;
}) {
  const { units, bar } = settings.use();
  exerciseSettings.use();
  const exercise = exerciseOf(item.exerciseId);
  const sticky = noteOf(item.exerciseId);
  const group = item.superset;
  const letter = useMemo(() => {
    if (group === undefined) return '';
    const groups = [
      ...new Set(items.map((one) => one.superset).filter((one) => one !== undefined)),
    ];
    return String.fromCharCode(65 + groups.indexOf(group));
  }, [group, items]);

  const addWarmup = () => {
    const at = item.sets.findIndex((set) => set.kind !== 'warmup');
    const kg = item.sets[at]?.kg ?? suggestion(item, at, before).kg;
    if (!kg)
      return toast(
        say(
          'Enter the weight of the first set, then the warm-up can be calculated.',
          'Scrie întâi greutatea primei serii, apoi calculez încălzirea.',
        ),
      );
    const least = exercise.equipment === 'barbell' ? bar : 0;
    const sets: SetEntry[] = warmupFor(kg, least, 2.5).map((set) => ({
      ...emptySet('warmup'),
      ...set,
    }));
    if (sets.length === 0)
      return toast(
        say(
          'The weight is too low for warm-up sets.',
          'Greutatea este prea mică pentru serii de încălzire.',
        ),
      );
    update((all) =>
      changeItem(all, item.id, {
        sets: [...sets, ...item.sets.filter((set) => set.kind !== 'warmup' || set.done)],
      }),
    );
  };

  const menu = () =>
    openMenu(exercise.name, [
      {
        icon: 'sticky_note_2',
        label: item.note ? say('Edit note', 'Schimbă nota') : say('Add a note', 'Adaugă o notă'),
        run: () =>
          openSheet((close) => (
            <NoteSheet
              close={close}
              title={say('Note for this workout', 'Notă pentru acest antrenament')}
              value={item.note ?? ''}
              save={(note) =>
                update((all) => changeItem(all, item.id, { note: note.trim() || undefined }))
              }
            />
          )),
      },
      {
        icon: 'timer',
        label: say('Change rest time', 'Schimbă pauza'),
        run: () =>
          openSheet((close) => (
            <RestSheet
              close={close}
              value={item.rest}
              save={(rest) => {
                update((all) => changeItem(all, item.id, { rest }));
                exerciseSettings.put({
                  ...exerciseSettings.find(item.exerciseId),
                  id: item.exerciseId,
                  rest,
                });
              }}
            />
          )),
      },
      trackingOf(item.exerciseId) === 'weight' && {
        icon: 'local_fire_department',
        label: say('Calculate warm-up sets', 'Calculează încălzirea'),
        run: addWarmup,
      },
      {
        icon: 'sync_alt',
        label: say('Replace exercise', 'Înlocuiește exercițiul'),
        run: () =>
          pickExercises(([id]) => {
            const [fresh] = id ? makeItems([id]) : [];
            if (fresh) {
              update((all) =>
                all.map((one) => (one.id === item.id ? { ...fresh, superset: group } : one)),
              );
            }
          }, true),
      },
      items.length > 1 && {
        icon: 'swap_vert',
        label: say('Reorder', 'Schimbă ordinea'),
        run: () =>
          openSheet((close) => (
            <OrderSheet
              close={close}
              title={say('Order of exercises', 'Ordinea exercițiilor')}
              rows={items.map((one) => ({ id: one.id, name: exerciseOf(one.exerciseId).name }))}
              save={(ids) =>
                update((all) =>
                  ids
                    .map((id) => all.find((one) => one.id === id))
                    .filter((one) => one !== undefined),
                )
              }
            />
          )),
      },
      group === undefined
        ? items.length > 1 && {
            icon: 'link',
            label: say('Make a superset', 'Fă un superset'),
            run: () =>
              openSheet((close) => (
                <SupersetSheet
                  close={close}
                  first={item.id}
                  rows={items.map((one) => ({ id: one.id, name: exerciseOf(one.exerciseId).name }))}
                  save={(ids) => update((all) => joinSuperset(all, ids))}
                />
              )),
          }
        : {
            icon: 'link_off',
            label: say('Remove from superset', 'Scoate din superset'),
            run: () => update((all) => leaveSuperset(all, item.id)),
          },
      {
        icon: 'delete',
        label: say('Remove exercise', 'Scoate exercițiul'),
        bad: true,
        run: () => remove(item.id),
      },
    ]);

  const last = lastTime(workouts.get(), item.exerciseId, before);
  return (
    <section className="item" aria-label={exercise.name}>
      <header className="item-head">
        <button type="button" className="item-name" onClick={() => openExercise(item.exerciseId)}>
          {exercise.name}
        </button>
        <IconButton
          icon="more_horiz"
          label={say(`Options for ${exercise.name}`, `Opțiuni pentru ${exercise.name}`)}
          onClick={menu}
          accent
        />
      </header>
      <p className="item-info">
        {letter && <span className="superset">Superset {letter}</span>}
        <span>
          {item.rest
            ? `${say('Rest', 'Pauză')} ${formatClock(item.rest)}`
            : say('No rest', 'Fără pauză')}
        </span>
        {!last && live && <span>{say('First time', 'Prima dată')}</span>}
      </p>
      {sticky && <p className="item-note fixed">{sticky}</p>}
      {item.note && <p className="item-note">{item.note}</p>}
      <SetTable
        item={item}
        tracking={exercise.tracking}
        units={units}
        live={live}
        before={before}
        broken={broken}
        focus={focus}
        onFocus={(setId, field) => openField(item.id, setId, field)}
        onTick={(setId) => onTick?.(item.id, setId)}
        onRemove={(setId) => remove(item.id, setId)}
        onSet={(setId) => {
          const set = item.sets.find((one) => one.id === setId);
          if (!set) return;
          openSheet((close) => (
            <SetSheet
              close={close}
              set={set}
              change={(change) => update((all) => changeSet(all, item.id, setId, change))}
              remove={() => remove(item.id, setId)}
            />
          ));
        }}
      />
      <button
        type="button"
        className="add-set"
        onClick={() => {
          tapLight();
          update((all) => addSet(all, item.id));
        }}
      >
        <Icon name="add" size={20} />
        {say('Add set', 'Adaugă o serie')}
      </button>
    </section>
  );
}
