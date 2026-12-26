import { memo, type PointerEvent, useRef, useState } from 'react';
import { formatClock, formatNumber, toUnits, type Units } from '../core/format.ts';
import { say, texts } from '../core/language.ts';
import { setMark } from '../core/lifting.ts';
import type { SetEntry, Tracking, WorkoutItem } from '../core/types.ts';
import { suggestion } from '../data/session.ts';
import { Icon } from '../ui/Icon.tsx';
import { KINDS, setShort } from './labels.ts';

export type Field = 'kg' | 'reps' | 'sec' | 'km';

export const COLUMNS: Record<Tracking, readonly Field[]> = {
  weight: ['kg', 'reps'],
  weighted: ['kg', 'reps'],
  assisted: ['kg', 'reps'],
  reps: ['reps'],
  duration: ['sec'],
  cardio: ['km', 'sec'],
};

const heading = (field: Field, tracking: Tracking, units: Units) => {
  if (field === 'reps') return say('Reps', 'Rep.');
  if (field === 'sec') return say('Time', 'Timp');
  if (field === 'km') return 'Km';
  const sign = tracking === 'weighted' ? '+' : tracking === 'assisted' ? '−' : '';
  return `${sign}${units}`;
};

const FIELD_NAMES: Record<Field, string> = texts({
  kg: ['weight', 'greutate'],
  reps: ['reps', 'repetări'],
  sec: ['time', 'timp'],
  km: ['distance', 'distanță'],
});

export function show(field: Field, value: number | undefined, units: Units): string {
  if (value === undefined) return '';
  if (field === 'sec') return formatClock(value);
  if (field === 'kg') return formatNumber(toUnits(value, units));
  return formatNumber(value);
}

export interface Focus {
  itemId: string;
  setId: string;
  field: Field;
  /** What was typed so far. Nothing means the old value is still there. */
  text?: string;
}

interface Props {
  item: WorkoutItem;
  tracking: Tracking;
  units: Units;
  live: boolean;
  /** Only workouts before this moment count as last time. */
  before?: number;
  focus?: Focus;
  broken: ReadonlySet<string>;
  onFocus: (setId: string, field: Field) => void;
  onTick: (setId: string) => void;
  onSet: (setId: string) => void;
  onRemove: (setId: string) => void;
}

function useSwipe(remove: () => void) {
  const start = useRef<{ x: number; y: number; time: number; caught: boolean } | null>(null);
  const [x, setX] = useState(0);
  const end = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    if (!from?.caught) return;
    const width = event.currentTarget.offsetWidth;
    const speed = (from.x - event.clientX) / Math.max(1, event.timeStamp - from.time);
    if (-x > width * 0.4 || (speed > 0.6 && -x > 40)) remove();
    else setX(0);
  };
  return {
    x,
    held: start.current?.caught ?? false,
    handlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        start.current = {
          x: event.clientX,
          y: event.clientY,
          time: event.timeStamp,
          caught: false,
        };
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        const from = start.current;
        if (!from) return;
        const across = event.clientX - from.x;
        if (!from.caught) {
          if (Math.abs(across) < 12 || Math.abs(across) < Math.abs(event.clientY - from.y)) return;
          from.caught = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setX(Math.min(0, across));
      },
      onPointerUp: end,
      onPointerCancel: () => {
        start.current = null;
        setX(0);
      },
      // A swipe that ends on a button must not press it too.
      onClickCapture: (event: { stopPropagation(): void }) => {
        if (x !== 0) event.stopPropagation();
      },
    },
  };
}

function Row({ at, set, ...props }: Props & { at: number; set: SetEntry }) {
  const { item, tracking, units, live, before, focus, broken } = props;
  const guess = suggestion(item, at, before);
  const swipe = useSwipe(() => props.onRemove(set.id));
  const mark = setMark(item.sets, at);
  const fields = COLUMNS[tracking];
  const last = 'done' in guess || guess.kind ? guess : undefined;
  const isLast = last && !item.sets.some((other) => other.id === last.id);
  return (
    <li
      className="set-place"
      data-set={set.id}
      {...swipe.handlers}
      style={{ '--swipe': `${swipe.x}px` } as React.CSSProperties}
    >
      {swipe.x < 0 && (
        <span className="set-gone" aria-hidden="true">
          {say('Delete', 'Șterge')}
        </span>
      )}
      <div
        className={`set-row${set.done && live ? ' done' : ''}${swipe.held ? ' held' : ''}`}
        data-fields={fields.length}
        data-live={live}
      >
        <button
          type="button"
          className={`set-mark ${set.kind}`}
          aria-label={say(
            `Set ${at + 1}, ${KINDS[set.kind]}. Edit`,
            `Seria ${at + 1}, ${KINDS[set.kind]}. Schimbă`,
          )}
          onClick={() => props.onSet(set.id)}
        >
          {mark}
        </button>
        <span className="set-last clip">
          {isLast ? setShort(last, tracking, units) : '–'}
          {broken.has(set.id) && (
            <span className="set-record">
              <Icon name="trophy" size={14} />
              <span className="unseen">Record</span>
            </span>
          )}
        </span>
        {fields.map((field) => {
          const here = focus?.setId === set.id && focus.field === field;
          // The guess stays in sight until something is typed over it.
          const erased = here && focus.text !== undefined;
          const value =
            here && focus.text !== undefined ? focus.text : show(field, set[field], units);
          return (
            <button
              key={field}
              type="button"
              className={`set-value${here ? ' here' : ''}${value ? '' : ' guess'}`}
              aria-label={`${say('Set', 'Seria')} ${at + 1}, ${FIELD_NAMES[field]}: ${value || say('empty', 'necompletat')}`}
              onClick={() => props.onFocus(set.id, field)}
            >
              {value || (erased ? '' : show(field, guess[field], units) || '–')}
            </button>
          );
        })}
        {live && (
          <button
            type="button"
            role="checkbox"
            aria-checked={Boolean(set.done)}
            aria-label={say(`Set ${at + 1} done`, `Seria ${at + 1} făcută`)}
            className="set-tick"
            onClick={() => props.onTick(set.id)}
          >
            <span>
              <Icon name="check" size={22} />
            </span>
          </button>
        )}
      </div>
    </li>
  );
}

export const SetTable = memo(function SetTable(props: Props) {
  const { item, tracking, units, live } = props;
  const fields = COLUMNS[tracking];
  return (
    <>
      <div className="set-row set-head" data-fields={fields.length} data-live={live}>
        <span>{say('Set', 'Serie')}</span>
        <span>{say('Previous', 'Data trecută')}</span>
        {fields.map((field) => (
          <span key={field}>{heading(field, tracking, units)}</span>
        ))}
        {live && <Icon name="check" size={18} />}
      </div>
      <ol>
        {item.sets.map((set, at) => (
          <Row key={set.id} at={at} set={set} {...props} />
        ))}
      </ol>
    </>
  );
});
