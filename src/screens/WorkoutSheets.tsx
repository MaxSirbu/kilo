import { type PointerEvent, useRef, useState } from 'react';
import { formatClock, formatNumber, fromUnits, toUnits } from '../core/format.ts';
import { say, texts } from '../core/language.ts';
import type { SetEntry, SetKind } from '../core/types.ts';
import { changeSettings, DEFAULTS, settings } from '../data/store.ts';
import { tapLight } from '../native/phone.ts';
import { Icon } from '../ui/Icon.tsx';
import { Sheet } from '../ui/layers.tsx';
import { NumberField, TextField } from '../ui/parts.tsx';
import { KINDS } from './labels.ts';

type Close = () => void;

export function NoteSheet({
  title,
  label = say('Note', 'Notă'),
  value,
  save,
  close,
  lines = true,
}: {
  title: string;
  label?: string;
  value: string;
  save: (text: string) => void;
  close: Close;
  lines?: boolean;
}) {
  const [text, setText] = useState(value);
  return (
    <Sheet title={title} close={close}>
      <TextField label={label} value={text} onChange={setText} lines={lines} focus />
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          onClick={() => {
            save(text);
            close();
          }}
        >
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

const RESTS = [0, 30, 60, 90, 120, 150, 180, 240, 300];

export function RestSheet({
  value,
  save,
  close,
}: {
  value: number;
  save: (seconds: number) => void;
  close: Close;
}) {
  const [rest, setRest] = useState(value);
  const step = (seconds: number) => {
    tapLight();
    setRest(Math.max(0, Math.min(900, rest + seconds)));
  };
  return (
    <Sheet title={say('Rest between sets', 'Pauza dintre serii')} close={close}>
      <div className="stepper">
        <button type="button" className="button plain" onClick={() => step(-15)}>
          −15 s
        </button>
        <output className="stepper-value">{rest ? formatClock(rest) : say('None', 'Fără')}</output>
        <button type="button" className="button plain" onClick={() => step(15)}>
          +15 s
        </button>
      </div>
      <div className="chips wrap">
        {RESTS.map((seconds) => (
          <button
            key={seconds}
            type="button"
            className="chip"
            aria-pressed={seconds === rest}
            onClick={() => setRest(seconds)}
          >
            {seconds ? formatClock(seconds) : say('None', 'Fără')}
          </button>
        ))}
      </div>
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          onClick={() => {
            save(rest);
            close();
          }}
        >
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

const RPES = [6, 7, 7.5, 8, 8.5, 9, 9.5, 10];
const LEFT: Record<number, string> = texts({
  6: ['about 4 more reps possible', 'mai puteai cam 4 repetări'],
  7: ['3 more reps possible', 'mai puteai 3 repetări'],
  7.5: ['2-3 more reps possible', 'mai puteai 2-3 repetări'],
  8: ['2 more reps possible', 'mai puteai 2 repetări'],
  8.5: ['1-2 more reps possible', 'mai puteai 1-2 repetări'],
  9: ['1 more rep possible', 'mai puteai o repetare'],
  9.5: ['maybe 1 more rep possible', 'poate mai puteai una'],
  10: ['no more reps possible', 'nu mai puteai niciuna'],
});

export function SetSheet({
  set,
  change,
  remove,
  close,
}: {
  set: SetEntry;
  change: (change: Partial<SetEntry>) => void;
  remove: () => void;
  close: Close;
}) {
  const [rpe, setRpe] = useState(set.rpe);
  return (
    <Sheet title={say('Type of set', 'Felul seriei')} close={close}>
      <div role="radiogroup" aria-label={say('Type of set', 'Felul seriei')}>
        {(Object.keys(KINDS) as SetKind[]).map((kind) => (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={set.kind === kind}
            className="row kind-row"
            onClick={() => {
              change({ kind });
              close();
            }}
          >
            <span className={`set-mark ${kind}`}>
              {{ normal: '1', warmup: say('W', 'Î'), drop: 'D', failure: say('F', 'E') }[kind]}
            </span>
            <span className="grow">{KINDS[kind]}</span>
            {set.kind === kind && <Icon name="check" />}
          </button>
        ))}
      </div>
      <h3 className="heading">{say('How hard it was', 'Cât de greu a fost')}</h3>
      <p className="note small">
        {rpe
          ? `RPE ${formatNumber(rpe)}: ${LEFT[rpe]}`
          : say('RPE: the effort of the set, from 6 to 10.', 'RPE: efortul seriei, de la 6 la 10.')}
      </p>
      <div className="chips wrap">
        {RPES.map((value) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={value === rpe}
            onClick={() => {
              const next = value === rpe ? undefined : value;
              setRpe(next);
              change({ rpe: next });
            }}
          >
            {formatNumber(value)}
          </button>
        ))}
      </div>
      <div className="sheet-foot">
        <button
          type="button"
          className="button bad"
          onClick={() => {
            close();
            remove();
          }}
        >
          {say('Delete set', 'Șterge seria')}
        </button>
      </div>
    </Sheet>
  );
}

const PLATES = [25, 20, 15, 10, 5, 2.5, 2, 1.25, 1, 0.5];
const BARS = [20, 15, 10, 7.5];

export function PlatesSheet({ close }: { close: Close }) {
  const { bar, plates, units } = settings.use();
  return (
    <Sheet title={say('Bar and plates', 'Bara și discurile')} close={close}>
      <NumberField
        label={say('Weight of the bar', 'Greutatea barei')}
        unit={units}
        value={toUnits(bar, units)}
        onChange={(value) =>
          changeSettings({ bar: value === undefined ? DEFAULTS.bar : fromUnits(value, units) })
        }
      />
      <div className="chips wrap">
        {BARS.map((kg) => (
          <button
            key={kg}
            type="button"
            className="chip"
            aria-pressed={kg === bar}
            onClick={() => changeSettings({ bar: kg })}
          >
            {formatNumber(toUnits(kg, units))} {units}
          </button>
        ))}
      </div>
      <h3 className="heading">{say('Plates at the gym', 'Discuri în sală')}</h3>
      <div className="chips wrap">
        {PLATES.map((kg) => {
          const here = plates.includes(kg);
          return (
            <button
              key={kg}
              type="button"
              className="chip"
              aria-pressed={here}
              onClick={() =>
                changeSettings({
                  plates: here ? plates.filter((plate) => plate !== kg) : [...plates, kg],
                })
              }
            >
              {here && <Icon name="check" size={18} />}
              {formatNumber(toUnits(kg, units))}
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

interface NamedRow {
  id: string;
  name: string;
}

export function SupersetSheet({
  rows,
  first,
  save,
  close,
}: {
  rows: NamedRow[];
  first: string;
  save: (ids: string[]) => void;
  close: Close;
}) {
  const [chosen, setChosen] = useState([first]);
  return (
    <Sheet title="Superset" close={close}>
      <p className="note">
        {say(
          'Choose the exercises done one after another, with no rest between them.',
          'Alege exercițiile făcute unul după altul, fără pauză între ele.',
        )}
      </p>
      {rows.map((row) => {
        const here = chosen.includes(row.id);
        return (
          <button
            key={row.id}
            type="button"
            role="checkbox"
            aria-checked={here}
            className="row"
            onClick={() =>
              setChosen(here ? chosen.filter((id) => id !== row.id) : [...chosen, row.id])
            }
          >
            <span className="check-box">{here && <Icon name="check" size={18} />}</span>
            <span className="grow">{row.name}</span>
          </button>
        );
      })}
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          disabled={chosen.length < 2}
          onClick={() => {
            save(chosen);
            close();
          }}
        >
          {chosen.length > 1
            ? say(`Link ${chosen.length} exercises`, `Leagă ${chosen.length} exerciții`)
            : say('Link exercises', 'Leagă exercițiile')}
        </button>
      </div>
    </Sheet>
  );
}

const ROW = 56;

/** Rows moved by their handle. With a keyboard the arrows do the same. */
export function OrderSheet({
  title,
  rows,
  save,
  close,
}: {
  title: string;
  rows: NamedRow[];
  save: (ids: string[]) => void;
  close: Close;
}) {
  const [order, setOrder] = useState(rows);
  const [held, setHeld] = useState<{ at: number; by: number } | null>(null);
  const from = useRef(0);

  const put = (next: NamedRow[]) => {
    setOrder(next);
    save(next.map((row) => row.id));
  };
  const move = (at: number, to: number) => {
    if (to < 0 || to >= order.length || at === to) return;
    const next = [...order];
    next.splice(to, 0, ...next.splice(at, 1));
    put(next);
  };
  const target = held
    ? Math.max(0, Math.min(order.length - 1, held.at + Math.round(held.by / ROW)))
    : 0;

  const drop = () => {
    if (held) move(held.at, target);
    setHeld(null);
  };

  const shift = (at: number) => {
    if (!held) return 0;
    if (at === held.at) return held.by;
    if (at > held.at && at <= target) return -ROW;
    if (at < held.at && at >= target) return ROW;
    return 0;
  };

  return (
    <Sheet title={title} close={close}>
      <ol className={held ? 'order moving' : 'order'}>
        {order.map((row, at) => (
          <li
            key={row.id}
            className={held?.at === at ? 'row held' : 'row'}
            style={{ transform: `translateY(${shift(at)}px)` }}
          >
            <span className="grow clip">{row.name}</span>
            <button
              type="button"
              className="icon-button handle"
              aria-label={say(
                `Move ${row.name}. Use the arrow keys`,
                `Mută ${row.name}. Folosește săgețile`,
              )}
              onPointerDown={(event: PointerEvent<HTMLElement>) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                from.current = event.clientY;
                tapLight();
                setHeld({ at, by: 0 });
              }}
              onPointerMove={(event) => {
                if (held) setHeld({ at: held.at, by: event.clientY - from.current });
              }}
              onPointerUp={drop}
              onPointerCancel={() => setHeld(null)}
              onKeyDown={(event) => {
                const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
                if (!by) return;
                event.preventDefault();
                move(at, at + by);
              }}
            >
              <Icon name="drag_indicator" />
            </button>
          </li>
        ))}
      </ol>
      <div className="sheet-foot">
        <button type="button" className="button" onClick={close}>
          {say('Done', 'Gata')}
        </button>
      </div>
    </Sheet>
  );
}
