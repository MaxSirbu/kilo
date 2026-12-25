import { useState } from 'react';
import { dailyEnergy } from '../core/energy.ts';
import { formatShort, formatWhole, fromUnits, toUnits } from '../core/format.ts';
import { newId } from '../core/id.ts';
import type { Activity, Formula, Goal, Profile } from '../core/types.ts';
import { changeSettings, measurements, settings } from '../data/store.ts';
import { latestWeight, targetFor } from '../data/target.ts';
import { NumberField, today } from '../ui/parts.tsx';

const FORMULAS: Record<Formula, string> = {
  male: 'Bărbat',
  female: 'Femeie',
  average: 'Prefer să nu spun',
};
const ACTIVITIES: Record<Activity, [name: string, detail: string]> = {
  low: ['Puțin activ', 'Stai mai mult jos și faci rar sport'],
  light: ['Ușor activ', 'Mergi pe jos sau faci sport de 1-3 ori pe săptămână'],
  medium: ['Activ', 'Faci sport de 3-5 ori pe săptămână'],
  high: ['Foarte activ', 'Faci sport aproape zilnic sau ai muncă fizică'],
};
const GOALS: Record<Goal, [name: string, detail: string]> = {
  lose: ['Slăbesc', 'Cam cu o cincime mai puțin decât consumi'],
  keep: ['Mă mențin', 'Cât consumi'],
  gain: ['Iau în masă', 'Cu o zecime mai mult decât consumi'],
};

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, [name: string, detail: string]>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="options">
      <legend className="heading">{label}</legend>
      {(Object.keys(options) as T[]).map((key) => (
        <label key={key} className="row">
          <input type="radio" name={label} checked={key === value} onChange={() => onChange(key)} />
          <span className="grow">
            {options[key][0]}
            <small>{options[key][1]}</small>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** The questions behind the daily target, the same at the first start and in the settings. */
export function useProfileForm() {
  const { profile, units } = settings.use();
  const [formula, setFormula] = useState<Formula>(profile?.formula ?? 'average');
  const [birthYear, setBirthYear] = useState(profile?.birthYear);
  const [height, setHeight] = useState(profile?.height);
  const [weight, setWeight] = useState(() => {
    const kg = latestWeight();
    return kg === undefined ? undefined : Math.round(toUnits(kg, units) * 10) / 10;
  });
  const [activity, setActivity] = useState<Activity>(profile?.activity ?? 'light');
  const [goal, setGoal] = useState<Goal>(profile?.goal ?? 'keep');

  const year = new Date().getFullYear();
  const age = birthYear === undefined ? undefined : year - birthYear;
  const kg = weight === undefined ? undefined : fromUnits(weight, units);
  const problems = [
    age !== undefined && String(birthYear).length === 4 && (age < 12 || age > 110)
      ? 'Verifică anul nașterii.'
      : '',
    height !== undefined && height > 99 && height > 250 ? 'Verifică înălțimea, în centimetri.' : '',
    kg !== undefined && kg > 400 ? 'Verifică greutatea.' : '',
  ].filter(Boolean);
  const full =
    age !== undefined &&
    age >= 12 &&
    age <= 110 &&
    height !== undefined &&
    height >= 100 &&
    height <= 250 &&
    kg !== undefined &&
    kg >= 25 &&
    kg <= 400;
  const next: Profile | undefined =
    full && birthYear !== undefined ? { formula, birthYear, height, activity, goal } : undefined;
  const target = next && kg !== undefined ? targetFor(next, kg) : undefined;
  const spent = next && kg !== undefined ? dailyEnergy(next, kg, year) : undefined;

  const save = () => {
    if (!next || !target || kg === undefined) return;
    const day = today.get();
    const old = measurements.get().find((one) => one.kind === 'weight' && one.day === day);
    if (Math.abs((latestWeight() ?? 0) - kg) > 0.05) {
      measurements.put({ id: old?.id ?? newId(), kind: 'weight', day, value: kg });
    }
    changeSettings({ profile: next, target, targetByHand: false });
  };

  const form = (
    <>
      <fieldset className="choice">
        <legend className="soft small">Formula de calcul</legend>
        <div className="chips wrap">
          {(Object.keys(FORMULAS) as Formula[]).map((key) => (
            <button
              key={key}
              type="button"
              className="chip"
              aria-pressed={formula === key}
              onClick={() => setFormula(key)}
            >
              {FORMULAS[key]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="fields three">
        <NumberField label="Anul nașterii" value={birthYear} onChange={setBirthYear} whole />
        <NumberField label="Înălțime" unit="cm" value={height} onChange={setHeight} whole />
        <NumberField label="Greutate" unit={units} value={weight} onChange={setWeight} />
      </div>
      {problems.map((problem) => (
        <p key={problem} className="problem">
          {problem}
        </p>
      ))}
      <Choices label="Cât te miști" options={ACTIVITIES} value={activity} onChange={setActivity} />
      <Choices label="Ce vrei" options={GOALS} value={goal} onChange={setGoal} />
      <div className="card proposal" role="status">
        {target && spent ? (
          <>
            <p>
              <b>{formatWhole(target.kcal)} kcal</b> pe zi
            </p>
            <p className="soft small">
              {formatShort(target.protein)} g proteine, {formatShort(target.carbs)} g carbohidrați,{' '}
              {formatShort(target.fat)} g grăsimi. Consumi cam{' '}
              {formatWhole(Math.round(spent / 10) * 10)} kcal pe zi.
            </p>
            {age !== undefined && age < 18 && goal === 'lose' && (
              <p className="soft small">
                Sub 18 ani nu propun mai puține calorii decât consumi. Vorbește cu un medic dacă
                vrei să slăbești.
              </p>
            )}
          </>
        ) : (
          <p className="soft">Completează anul, înălțimea și greutatea ca să vezi ținta.</p>
        )}
      </div>
      <p className="note small">
        Este o estimare după formula Mifflin-St Jeor, nu un sfat medical. Dacă ești însărcinată sau
        ai o boală, stabilește ținta cu un medic.
      </p>
    </>
  );
  return { form, ready: target !== undefined, save };
}
