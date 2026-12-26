import { useState } from 'react';
import { energyOf } from '../core/energy.ts';
import { count, formatNumber, formatShort, formatWhole } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { amountOf, NOTHING, recipePortion } from '../core/nutrition.ts';
import type { DiaryEntry, Food, MealSlot, Nutrients, Recipe } from '../core/types.ts';
import { eat, eatNumbers, eatRecipe, entryName, foodOf, type Place } from '../data/meals.ts';
import { diary, foods, recipes } from '../data/store.ts';
import { IconButton } from '../ui/Icon.tsx';
import { ask, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { NumberField, TextField } from '../ui/parts.tsx';
import { SLOT_ORDER, SLOTS } from './labels.ts';

type Close = () => void;

export const amountText = (entry: DiaryEntry): string => {
  if (entry.grams !== undefined) return `${formatNumber(entry.grams)} ${entry.unit ?? 'g'}`;
  if (entry.portions !== undefined) {
    return entry.portions === 1
      ? say('1 serving', '1 porție')
      : `${formatNumber(entry.portions)} ${say('servings', 'porții')}`;
  }
  return say('typed in', 'scris de mână');
};

export function Values({ value }: { value: Nutrients }) {
  return (
    <dl className="values">
      <div>
        <dt>{say('Calories', 'Calorii')}</dt>
        <dd>{formatWhole(value.kcal)}</dd>
      </div>
      <div>
        <dt>{say('Protein', 'Proteine')}</dt>
        <dd>{formatShort(value.protein)} g</dd>
      </div>
      <div>
        <dt>{say('Carbs', 'Carbohidrați')}</dt>
        <dd>{formatShort(value.carbs)} g</dd>
      </div>
      <div>
        <dt>{say('Fat', 'Grăsimi')}</dt>
        <dd>{formatShort(value.fat)} g</dd>
      </div>
    </dl>
  );
}

function SlotChips({ value, onChange }: { value: MealSlot; onChange: (slot: MealSlot) => void }) {
  return (
    <div className="chips" role="radiogroup" aria-label={say('Meal', 'Masa')}>
      {SLOT_ORDER.map((slot) => (
        <button
          key={slot}
          type="button"
          role="radio"
          aria-checked={slot === value}
          className="chip"
          onClick={() => onChange(slot)}
        >
          {SLOTS[slot]}
        </button>
      ))}
    </div>
  );
}

/** The amount somebody takes most likely: like last time, or one portion. */
export function usualGrams(food: Food): number {
  const last = diary.get().findLast((entry) => entry.foodId === food.id && entry.grams);
  return last?.grams ?? food.portions[0]?.grams ?? 100;
}

function AmountSheet({
  food,
  place,
  entry,
  amount,
  save,
  done,
  close,
}: {
  food: Food;
  place?: Place;
  /** The entry that is changed, when there is one. */
  entry?: DiaryEntry;
  /** The amount to begin with, when it is known. */
  amount?: number;
  /** Used instead of the diary, by recipes. */
  save?: (grams: number) => void;
  done?: (entry: DiaryEntry) => void;
  close: Close;
}) {
  const [start] = useState(() => {
    const grams = amount ?? entry?.grams ?? usualGrams(food);
    // "2 eggs" reads better than "100 g", as long as the amount is a round number of portions.
    const portion = food.portions.findIndex((one) => {
      const times = grams / one.grams;
      return times <= 20 && Math.abs(times * 2 - Math.round(times * 2)) < 0.001 && times > 0;
    });
    const size = food.portions[portion]?.grams ?? 1;
    return { portion, times: grams / size };
  });
  const [portion, setPortion] = useState(start.portion);
  const [times, setTimes] = useState<number | undefined>(start.times);
  const [slot, setSlot] = useState(entry?.slot ?? place?.slot);
  const size = food.portions[portion]?.grams ?? 1;
  const grams = Math.round((times ?? 0) * size * 10) / 10;
  const step = portion < 0 ? 10 : 0.5;

  const choose = (next: number) => {
    const wanted = food.portions[next]?.grams ?? 1;
    setPortion(next);
    setTimes(
      next < 0 ? Math.round(grams) || 100 : Math.max(0.5, Math.round((grams / wanted) * 2) / 2),
    );
  };

  const keep = () => {
    if (save) save(grams);
    else if (entry) diary.put({ ...entry, ...(slot && { slot }), grams, ...amountOf(food, grams) });
    else if (place && slot) done?.(eat(food, grams, { ...place, slot }));
    close();
  };

  return (
    <Sheet title={food.name} close={close}>
      {food.brand && <p className="note">{food.brand}</p>}
      <div className="amount">
        <IconButton
          icon="remove"
          label={say('Less', 'Mai puțin')}
          onClick={() => setTimes(Math.max(step, (times ?? 0) - step))}
        />
        <NumberField
          label={portion < 0 ? say('Amount', 'Cantitate') : say('How many', 'Câte')}
          unit={food.portions[portion]?.name ?? food.unit}
          value={times}
          onChange={setTimes}
        />
        <IconButton
          icon="add"
          label={say('More', 'Mai mult')}
          onClick={() => setTimes((times ?? 0) + step)}
        />
      </div>
      <div className="chips wrap" role="radiogroup" aria-label={say('Measure', 'Măsura')}>
        <button
          type="button"
          role="radio"
          aria-checked={portion < 0}
          className="chip"
          onClick={() => choose(-1)}
        >
          {food.unit === 'ml' ? say('milliliters', 'mililitri') : say('grams', 'grame')}
        </button>
        {food.portions.map((one, at) => (
          <button
            key={one.name}
            type="button"
            role="radio"
            aria-checked={portion === at}
            className="chip"
            onClick={() => choose(at)}
          >
            {one.name} ({formatNumber(one.grams)} {food.unit})
          </button>
        ))}
      </div>
      <Values value={amountOf(food, grams)} />
      {slot && <SlotChips value={slot} onChange={setSlot} />}
      <div className="sheet-foot">
        {entry && <RemoveEntry entry={entry} close={close} />}
        <button type="button" className="button" disabled={!grams} onClick={keep}>
          {entry || save ? say('Save', 'Salvează') : say('Add', 'Adaugă')}
        </button>
      </div>
    </Sheet>
  );
}

function RemoveEntry({ entry, close }: { entry: DiaryEntry; close: Close }) {
  return (
    <button
      type="button"
      className="button bad"
      onClick={() => {
        close();
        removeEntry(entry);
      }}
    >
      {say('Delete', 'Șterge')}
    </button>
  );
}

export function removeEntry(entry: DiaryEntry) {
  diary.remove(entry.id);
  toast(say(`“${entryName(entry)}” deleted.`, `„${entryName(entry)}” a fost șters.`), {
    label: say('Undo', 'Anulează'),
    run: () => diary.put(entry),
  });
}

function PortionSheet({
  recipe,
  place,
  entry,
  done,
  close,
}: {
  recipe: Recipe;
  place?: Place;
  entry?: DiaryEntry;
  done?: (entry: DiaryEntry) => void;
  close: Close;
}) {
  const [portions, setPortions] = useState<number | undefined>(entry?.portions ?? 1);
  const [slot, setSlot] = useState(entry?.slot ?? place?.slot);
  const value = recipePortion(recipe, portions ?? 0);
  return (
    <Sheet title={recipe.name} close={close}>
      <div className="amount">
        <IconButton
          icon="remove"
          label={say('Less', 'Mai puțin')}
          onClick={() => setPortions(Math.max(0.5, (portions ?? 0) - 0.5))}
        />
        <NumberField
          label={say('Servings', 'Câte porții')}
          value={portions}
          onChange={setPortions}
        />
        <IconButton
          icon="add"
          label={say('More', 'Mai mult')}
          onClick={() => setPortions((portions ?? 0) + 0.5)}
        />
      </div>
      <Values value={value} />
      {slot && <SlotChips value={slot} onChange={setSlot} />}
      <div className="sheet-foot">
        {entry && <RemoveEntry entry={entry} close={close} />}
        <button
          type="button"
          className="button"
          disabled={!portions}
          onClick={() => {
            if (entry) diary.put({ ...entry, ...(slot && { slot }), portions, ...value });
            else if (place && slot && portions) {
              done?.(eatRecipe(recipe, portions, { ...place, slot }));
            }
            close();
          }}
        >
          {entry ? say('Save', 'Salvează') : say('Add', 'Adaugă')}
        </button>
      </div>
    </Sheet>
  );
}

const countedText = (kcal: number) =>
  say(
    `The macros add up to ${formatWhole(kcal)} kcal.`,
    `Din macronutrienți ies ${formatWhole(kcal)} kcal.`,
  );

const NUMBERS = () =>
  [
    ['protein', say('Protein', 'Proteine')],
    ['carbs', say('Carbs', 'Carbohidrați')],
    ['fat', say('Fat', 'Grăsimi')],
  ] as const;

function NumbersSheet({
  place,
  entry,
  done,
  close,
}: {
  place?: Place;
  entry?: DiaryEntry;
  done?: (entry: DiaryEntry) => void;
  close: Close;
}) {
  const [name, setName] = useState(entry?.name ?? '');
  const [kcal, setKcal] = useState(entry?.kcal);
  const [rest, setRest] = useState<Partial<Nutrients>>(entry ?? {});
  const [slot, setSlot] = useState(entry?.slot ?? place?.slot);
  const macros = { protein: rest.protein ?? 0, carbs: rest.carbs ?? 0, fat: rest.fat ?? 0 };
  const counted = Math.round(energyOf(macros));
  return (
    <Sheet
      title={entry ? say('Edit values', 'Schimbă valorile') : say('Quick calories', 'Doar calorii')}
      close={close}
    >
      <NumberField
        label={say('Calories', 'Calorii')}
        unit="kcal"
        value={kcal}
        onChange={setKcal}
        focus={!entry}
        whole
      />
      <TextField
        label={say('Name', 'Nume')}
        value={name}
        onChange={setName}
        placeholder={say('For example, cake', 'De exemplu, prăjitură')}
      />
      <div className="fields three">
        {NUMBERS().map(([key, label]) => (
          <NumberField
            key={key}
            label={label}
            unit="g"
            value={rest[key]}
            onChange={(value) => setRest({ ...rest, [key]: value })}
          />
        ))}
      </div>
      {!kcal && counted > 0 && <p className="note small">{countedText(counted)}</p>}
      {slot && <SlotChips value={slot} onChange={setSlot} />}
      <div className="sheet-foot">
        {entry && <RemoveEntry entry={entry} close={close} />}
        <button
          type="button"
          className="button"
          disabled={!(kcal || counted)}
          onClick={() => {
            const values = { kcal: kcal || counted, ...macros };
            const title = name.trim() || say('Calories', 'Calorii');
            if (entry) diary.put({ ...entry, ...(slot && { slot }), name: title, ...values });
            else if (place && slot) done?.(eatNumbers(title, values, { ...place, slot }));
            close();
          }}
        >
          {entry ? say('Save', 'Salvează') : say('Add', 'Adaugă')}
        </button>
      </div>
    </Sheet>
  );
}

export const openAmount = (food: Food, place: Place, done?: (entry: DiaryEntry) => void) =>
  openSheet((close) => <AmountSheet food={food} place={place} done={done} close={close} />);

export const openGrams = (food: Food, grams: number | undefined, save: (grams: number) => void) =>
  openSheet((close) => <AmountSheet food={food} amount={grams} save={save} close={close} />);

export const openPortions = (recipe: Recipe, place: Place, done?: (entry: DiaryEntry) => void) =>
  openSheet((close) => <PortionSheet recipe={recipe} place={place} done={done} close={close} />);

export const openNumbers = (place: Place, done?: (entry: DiaryEntry) => void) =>
  openSheet((close) => <NumbersSheet place={place} done={done} close={close} />);

/** Opens an entry of the diary for a change. When its food is gone, its numbers can be changed. */
export function openEntry(entry: DiaryEntry) {
  const food = foodOf(entry.foodId);
  const recipe = recipes.find(entry.recipeId);
  openSheet((close) => {
    if (food && entry.grams) return <AmountSheet food={food} entry={entry} close={close} />;
    if (recipe) return <PortionSheet recipe={recipe} entry={entry} close={close} />;
    return <NumbersSheet entry={entry} close={close} />;
  });
}

function FoodForm({
  old,
  name: typed = '',
  barcode,
  done,
  close,
}: {
  old?: Food;
  name?: string;
  barcode?: string;
  done?: (food: Food) => void;
  close: Close;
}) {
  const [name, setName] = useState(old?.name ?? typed);
  const [brand, setBrand] = useState(old?.brand ?? '');
  const [unit, setUnit] = useState<Food['unit']>(old?.unit ?? 'g');
  const [values, setValues] = useState<Partial<Nutrients>>(old?.per100 ?? {});
  const [portionName, setPortionName] = useState(old?.portions[0]?.name ?? '');
  const [portionGrams, setPortionGrams] = useState(old?.portions[0]?.grams);
  const macros = { protein: values.protein ?? 0, carbs: values.carbs ?? 0, fat: values.fat ?? 0 };
  const grams = macros.protein + macros.carbs + macros.fat;
  const counted = Math.round(energyOf(macros));
  // Fibre and alcohol explain small differences; a big one is most likely a typing mistake.
  const odd =
    values.kcal !== undefined &&
    counted > 0 &&
    Math.abs(values.kcal - counted) > 60 + counted * 0.3;
  const code = old?.barcode ?? barcode;

  const save = () => {
    const portion =
      portionGrams && portionGrams > 0
        ? [{ name: portionName.trim() || say('serving', 'porție'), grams: portionGrams }]
        : [];
    const food: Food = {
      id: old?.id ?? newId(),
      name: name.trim(),
      ...(brand.trim() && { brand: brand.trim() }),
      ...(code && { barcode: code }),
      unit,
      per100: { ...NOTHING, kcal: values.kcal ?? counted, ...macros },
      portions: [...portion, ...(old?.portions.slice(1) ?? [])],
      source: 'own',
    };
    foods.put(food);
    close();
    done?.(food);
  };

  return (
    <Sheet
      title={old ? say('Edit food', 'Schimbă alimentul') : say('New food', 'Aliment nou')}
      close={close}
      tall
    >
      {code && (
        <p className="note small">
          {say('Barcode:', 'Cod de bare:')} {code}
        </p>
      )}
      <TextField
        label={say('Name', 'Nume')}
        value={name}
        onChange={setName}
        focus={!old && !typed}
      />
      <TextField
        label={say('Brand, if any', 'Marcă, dacă are')}
        value={brand}
        onChange={setBrand}
      />
      <div className="chips" role="radiogroup" aria-label={say('Measured in', 'Se măsoară în')}>
        {(['g', 'ml'] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={unit === key}
            className="chip"
            onClick={() => setUnit(key)}
          >
            {key === 'g'
              ? say('Food, in grams', 'Mâncare, în grame')
              : say('Drink, in milliliters', 'Băutură, în mililitri')}
          </button>
        ))}
      </div>
      <h3 className="heading">{say(`Values per 100 ${unit}`, `Valori la 100 ${unit}`)}</h3>
      <div className="fields">
        <NumberField
          label={say('Calories', 'Calorii')}
          unit="kcal"
          value={values.kcal}
          onChange={(kcal) => setValues({ ...values, kcal })}
        />
        {NUMBERS().map(([key, label]) => (
          <NumberField
            key={key}
            label={label}
            unit="g"
            value={values[key]}
            onChange={(value) => setValues({ ...values, [key]: value })}
          />
        ))}
      </div>
      {grams > 100.5 && (
        <p className="problem">
          {say(
            `Macros cannot add up to more than 100 g per 100 ${unit}.`,
            `Macronutrienții nu pot trece de 100 g la 100 ${unit}.`,
          )}
        </p>
      )}
      {odd && grams <= 100.5 && (
        <p className="note small">
          {countedText(counted)}{' '}
          {say(
            'Check the label if the difference is large.',
            'Verifică eticheta dacă diferența e mare.',
          )}
        </p>
      )}
      <h3 className="heading">{say('A serving, if you like', 'O porție, dacă vrei')}</h3>
      <div className="fields">
        <TextField
          label={say('What to call it', 'Cum îi spui')}
          value={portionName}
          onChange={setPortionName}
          placeholder={say('slice, piece', 'felie, bucată')}
        />
        <NumberField
          label={say('Size', 'Cât are')}
          unit={unit}
          value={portionGrams}
          onChange={setPortionGrams}
        />
      </div>
      <div className="sheet-foot">
        {old && (
          <button
            type="button"
            className="button bad"
            onClick={async () => {
              const yes = await ask({
                title: say('Delete the food?', 'Ștergi alimentul?'),
                text: say(
                  'The days when you ate it stay the same.',
                  'Zilele în care l-ai mâncat rămân la fel.',
                ),
                yes: say('Delete', 'Șterge'),
                bad: true,
              });
              if (!yes) return;
              foods.remove(old.id);
              close();
            }}
          >
            {say('Delete', 'Șterge')}
          </button>
        )}
        <button
          type="button"
          className="button"
          disabled={!name.trim() || grams > 100.5 || (values.kcal === undefined && !counted)}
          onClick={save}
        >
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

export const openFoodForm = (options: {
  old?: Food;
  name?: string;
  barcode?: string;
  done?: (food: Food) => void;
}) => openSheet((close) => <FoodForm {...options} close={close} />);

export const portionsText = (recipe: Recipe) =>
  `${count(recipe.portions, say('serving', 'porție'), say('servings', 'porții'))}, ${formatWhole(recipePortion(recipe).kcal)} kcal ${
    recipe.portions === 1 ? '' : say('each', 'fiecare')
  }`.trim();
