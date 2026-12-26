import { useState } from 'react';
import { dayOf } from '../core/dates.ts';
import { fromUnits, toUnits } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say, texts } from '../core/language.ts';
import type { MeasureKind, Measurement } from '../core/types.ts';
import { measurements, settings } from '../data/store.ts';
import { refreshTarget } from '../data/target.ts';
import { openSheet, Sheet, toast } from '../ui/layers.tsx';
import { NumberField } from '../ui/parts.tsx';

export const MEASURES: Record<MeasureKind, string> = texts({
  weight: ['Weight', 'Greutate'],
  fat: ['Body fat', 'Grăsime corporală'],
  waist: ['Waist', 'Talie'],
  chest: ['Chest', 'Piept'],
  hips: ['Hips', 'Șolduri'],
  arm: ['Arm', 'Braț'],
  thigh: ['Thigh', 'Coapsă'],
  neck: ['Neck', 'Gât'],
});

/** Anything above is a typing mistake. */
const MOST: Record<MeasureKind, number> = {
  weight: 400,
  fat: 75,
  waist: 250,
  chest: 250,
  hips: 250,
  arm: 100,
  thigh: 150,
  neck: 100,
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

  const [day, setDay] = useState(old?.day ?? first);
  const same = old ?? measurements.get().find((one) => one.kind === kind && one.day === day);
  const last = measurements.get().findLast((one) => one.kind === kind);
  const [value, setValue] = useState(() => {
    const begin = same ?? last;
    return begin && shownValue(kind, begin.value, units);
  });
  const real = value === undefined ? 0 : kind === 'weight' ? fromUnits(value, units) : value;
  const wrong = real > MOST[kind] || (kind === 'weight' && real > 0 && real < 20);
  return (
    <Sheet title={MEASURES[kind]} close={close}>
      <NumberField
        label={say('Value', 'Valoare')}
        unit={unitOf(kind, units)}
        value={value}
        onChange={setValue}
        focus
      />
      {wrong && (
        <p className="problem">
          {say('Check the number, it looks wrong.', 'Verifică numărul, pare greșit.')}
        </p>
      )}
      <label className="field">
        <span>{say('Day', 'Ziua')}</span>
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
              toast(say('Measurement deleted.', 'Măsurătoarea a fost ștearsă.'), {
                label: say('Undo', 'Anulează'),
                run: () => {
                  measurements.put(same);
                  refreshTarget();
                },
              });
            }}
          >
            {say('Delete', 'Șterge')}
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
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

export const openMeasure = (kind: MeasureKind, day = dayOf(Date.now()), old?: Measurement) =>
  openSheet((close) => <MeasureSheet kind={kind} day={day} old={old} close={close} />);
