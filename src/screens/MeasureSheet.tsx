import { useState } from 'react';
import { dayOf } from '../core/dates.ts';
import { fromUnits, toUnits } from '../core/format.ts';
import { newId } from '../core/id.ts';
import type { MeasureKind, Measurement } from '../core/types.ts';
import { measurements, settings } from '../data/store.ts';
import { refreshTarget } from '../data/target.ts';
import { openSheet, Sheet, toast } from '../ui/layers.tsx';
import { NumberField } from '../ui/parts.tsx';

export const MEASURES: Record<MeasureKind, { name: string; most: number }> = {
  weight: { name: 'Greutate', most: 400 },
  fat: { name: 'Grăsime corporală', most: 75 },
  waist: { name: 'Talie', most: 250 },
  chest: { name: 'Piept', most: 250 },
  hips: { name: 'Șolduri', most: 250 },
  arm: { name: 'Braț', most: 100 },
  thigh: { name: 'Coapsă', most: 150 },
  neck: { name: 'Gât', most: 100 },
};

export const unitOf = (kind: MeasureKind, units: 'kg' | 'lb') =>
  kind === 'weight' ? units : kind === 'fat' ? '%' : 'cm';

const tenth = (value: number) => Math.round(value * 10) / 10;

export const shownValue = (kind: MeasureKind, value: number, units: 'kg' | 'lb') =>
  kind === 'weight' ? tenth(toUnits(value, units)) : value;

function MeasureSheet({
  kind,
  day: first,
  old,
  close,
}: {
  kind: MeasureKind;
  day: string;
  old?: Measurement;
  close: () => void;
}) {
  const { units } = settings.use();
  const { name, most } = MEASURES[kind];
  const [day, setDay] = useState(old?.day ?? first);
  const same = old ?? measurements.get().find((one) => one.kind === kind && one.day === day);
  const last = measurements.get().findLast((one) => one.kind === kind);
  const [value, setValue] = useState(() => {
    const begin = same ?? last;
    return begin && shownValue(kind, begin.value, units);
  });
  const real = value === undefined ? 0 : kind === 'weight' ? fromUnits(value, units) : value;
  const wrong = real > most || (kind === 'weight' && real > 0 && real < 20);
  return (
    <Sheet title={name} close={close}>
      <NumberField
        label="Valoare"
        unit={unitOf(kind, units)}
        value={value}
        onChange={setValue}
        focus
      />
      {wrong && <p className="problem">Verifică numărul, pare greșit.</p>}
      <label className="field">
        <span>Ziua</span>
        <span className="input">
          <input
            type="date"
            value={day}
            max={dayOf(Date.now())}
            onChange={(event) => event.target.value && setDay(event.target.value)}
          />
        </span>
      </label>
      <div className="sheet-foot">
        {same && (
          <button
            type="button"
            className="button bad"
            onClick={() => {
              measurements.remove(same.id);
              refreshTarget();
              close();
              toast('Măsurătoarea a fost ștearsă.', {
                label: 'Anulează',
                run: () => {
                  measurements.put(same);
                  refreshTarget();
                },
              });
            }}
          >
            Șterge
          </button>
        )}
        <button
          type="button"
          className="button"
          disabled={!real || wrong}
          onClick={() => {
            // One value for a day: writing it again changes it.
            const there = measurements
              .get()
              .find((one) => one.kind === kind && one.day === day && one.id !== old?.id);
            if (there && old) measurements.remove(there.id);
            measurements.put({ id: old?.id ?? there?.id ?? newId(), kind, day, value: real });
            if (kind === 'weight') refreshTarget();
            close();
          }}
        >
          Salvează
        </button>
      </div>
    </Sheet>
  );
}

export const openMeasure = (kind: MeasureKind, day = dayOf(Date.now()), old?: Measurement) =>
  openSheet((close) => <MeasureSheet kind={kind} day={day} old={old} close={close} />);
