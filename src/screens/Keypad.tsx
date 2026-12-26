import type { ReactNode } from 'react';
import { formatNumber, toUnits, type Units } from '../core/format.ts';
import { say } from '../core/language.ts';
import { platesFor } from '../core/lifting.ts';
import { settings } from '../data/store.ts';
import { tapLight } from '../native/phone.ts';
import { Icon } from '../ui/Icon.tsx';

/** The own keyboard of the set table: big keys, steps, and the plates for the bar. */
export function Keypad({
  onKey,
  onDelete,
  onStep,
  onNext,
  onHide,
  comma,
  next,
  children,
}: {
  onKey: (key: string) => void;
  onDelete: () => void;
  onStep: (direction: 1 | -1) => void;
  onNext: () => void;
  onHide: () => void;
  comma: string | null;
  next: ReactNode;
  children?: ReactNode;
}) {
  const press = (run: () => void) => ({
    type: 'button' as const,
    // The key answers when the finger lands, and the field keeps its place.
    onPointerDown: (event: { preventDefault(): void; button: number }) => {
      if (event.button !== 0) return;
      event.preventDefault();
      tapLight();
      run();
    },
    onKeyDown: (event: { key: string; preventDefault(): void }) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      run();
    },
  });
  // These two may close the keypad. They wait for the finger to lift: closed any earlier, the click that
  // follows would fall on what was behind the key, such as the tick of a set.
  const lift = (run: () => void) => ({
    type: 'button' as const,
    onPointerDown: (event: { preventDefault(): void; button: number }) => {
      if (event.button !== 0) return;
      event.preventDefault();
      tapLight();
    },
    onClick: run,
  });
  const digit = (key: string) => (
    <button key={key} {...press(() => onKey(key))}>
      {key}
    </button>
  );
  return (
    <section className="keypad" aria-label={say('Keypad for sets', 'Tastatură pentru serii')}>
      {children}
      <div className="keys">
        {['1', '2', '3'].map(digit)}
        <button
          className="side"
          aria-label={say('Hide the keypad', 'Ascunde tastatura')}
          {...lift(onHide)}
        >
          <Icon name="keyboard_hide" />
        </button>
        {['4', '5', '6'].map(digit)}
        <div className="side pair">
          <button aria-label={say('Less', 'Mai puțin')} {...press(() => onStep(-1))}>
            <Icon name="remove" />
          </button>
          <button aria-label={say('More', 'Mai mult')} {...press(() => onStep(1))}>
            <Icon name="add" />
          </button>
        </div>
        {['7', '8', '9'].map(digit)}
        <button className="side next" {...lift(onNext)}>
          {next}
        </button>
        {comma === null ? <span /> : digit(comma)}
        {digit('0')}
        <button aria-label={say('Delete', 'Șterge')} {...press(onDelete)}>
          <Icon name="backspace" />
        </button>
      </div>
    </section>
  );
}

const PLATE_HEIGHT: Record<number, number> = { 25: 44, 20: 44, 15: 38, 10: 33, 5: 26, 2.5: 21 };

/** One side of the loaded bar, drawn with the colours plates have in competitions. */
export function PlateBar({
  kg,
  units,
  onSetup,
}: {
  kg: number;
  units: Units;
  onSetup: () => void;
}) {
  const { bar, plates } = settings.use();
  const { side, missing } = platesFor(kg, bar, plates);
  const show = (value: number) => formatNumber(toUnits(value, units));
  const words =
    kg < bar
      ? say(
          `Less than the ${show(bar)} ${units} bar`,
          `Mai puțin decât bara de ${show(bar)} ${units}`,
        )
      : side.length === 0
        ? say('Just the bar', 'Doar bara')
        : `${side.map(show).join(' + ')} ${say('on each side', 'pe fiecare parte')}`;
  return (
    <button type="button" className="plates" onClick={onSetup}>
      <span className="plates-draw" aria-hidden="true">
        <i className="shaft" />
        {side.map((plate, at) => (
          <i
            key={at}
            className="plate"
            data-kg={plate}
            style={{ height: PLATE_HEIGHT[plate] ?? 17 }}
          />
        ))}
      </span>
      <span className="grow">
        {words}
        {missing > 0.001 && kg >= bar && (
          <small>
            {say(`${show(missing)} ${units} missing`, `Mai lipsesc ${show(missing)} ${units}`)}
          </small>
        )}
      </span>
      <Icon name="tune" size={20} />
    </button>
  );
}
