import { type ReactNode, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { formatNumber, formatWhole } from '../core/format.ts';
import { say } from '../core/language.ts';
import { amountOf, habits, recipePortion } from '../core/nutrition.ts';
import { search } from '../core/search.ts';
import type { DiaryEntry, Food, Recipe } from '../core/types.ts';
import { foodList } from '../data/foods.ts';
import { eat, eatAgain, entryName, foodOf, type Place } from '../data/meals.ts';
import { findBarcode, findProducts } from '../data/products.ts';
import { diary, foods, recipes } from '../data/store.ts';
import { isPhone, tapLight } from '../native/phone.ts';
import { scanBarcode } from '../native/scanner.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openPage, openRise, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, SearchField, Segments } from '../ui/parts.tsx';
import {
  amountText,
  openAmount,
  openEntry,
  openFoodForm,
  openNumbers,
  openPortions,
  portionsText,
  usualGrams,
} from './FoodSheets.tsx';
import { SLOTS } from './labels.ts';
import { openRecipe } from './RecipePage.tsx';

type Tab = 'recent' | 'recipes' | 'own';
const TABS = () =>
  [
    ['recent', say('Recent', 'Recente')],
    ['recipes', say('Recipes', 'Rețete')],
    ['own', say('My foods', 'Ale mele')],
  ] as const;

export function FoodRow({
  name,
  detail,
  kcal,
  onPress,
  onAdd,
  addLabel,
}: {
  name: string;
  detail: ReactNode;
  kcal: number;
  onPress: () => void;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <li className="food">
      <button type="button" className="row row-main" onClick={onPress}>
        <span className="grow">
          <span className="food-name">{name}</span>
          <small>{detail}</small>
        </span>
        <span className="end">{formatWhole(kcal)}</span>
      </button>
      {onAdd && (
        <IconButton
          icon="add"
          label={addLabel ?? say(`Add ${name}`, `Adaugă ${name}`)}
          onClick={onAdd}
          accent
        />
      )}
    </li>
  );
}

const foodDetail = (food: Food, grams = 100) => {
  const portion = food.portions.find((one) => one.grams === grams);
  const amount = `${formatNumber(grams)} ${food.unit}`;
  return [food.brand, portion ? `1 ${portion.name}, ${amount}` : amount]
    .filter(Boolean)
    .join(' · ');
};

const readFood = (food: Food): [string, string] => [
  food.name,
  `${food.brand ?? ''} ${food.words ?? ''}`,
];

/** Own foods and saved products first, then the list that comes with the app. */
function useFoods(): Food[] {
  const own = foods.use();
  return useMemo(() => {
    const ids = new Set(own.map((food) => food.id));
    return [...own, ...foodList().filter((food) => !ids.has(food.id))];
  }, [own]);
}

type Online = { state: 'asleep' | 'busy' | 'failed' } | { state: 'ready'; found: Food[] };

/** Products are asked for only on a tap, so nothing that is typed leaves the phone by itself. */
function useOnline(query: string) {
  const [online, setOnline] = useState<Online>({ state: 'asleep' });
  const [asked, setAsked] = useState('');
  useEffect(() => {
    if (!asked) return;
    const stop = new AbortController();
    setOnline({ state: 'busy' });
    findProducts(asked, stop.signal).then(
      (found) => {
        if (!stop.signal.aborted) setOnline({ state: 'ready', found });
      },
      () => {
        if (!stop.signal.aborted) setOnline({ state: 'failed' });
      },
    );
    return () => stop.abort();
  }, [asked]);
  const clean = query.trim();
  const now: Online = asked === clean ? online : { state: 'asleep' };
  return {
    online: now,
    ask: () => {
      setAsked('');
      setTimeout(() => setAsked(clean));
    },
  };
}

function TypeCode({
  why,
  done,
  close,
}: {
  why?: string;
  done: (code: string) => void;
  close: () => void;
}) {
  const [code, setCode] = useState('');
  const ready = code.length >= 8;
  const look = () => {
    close();
    done(code);
  };
  return (
    <Sheet title={say('Type the barcode', 'Scrie codul de bare')} close={close}>
      {why && <p className="soft sheet-why">{why}</p>}
      <div className="field">
        <label htmlFor="barcode">
          <span className="soft small">
            {say('The digits under the code', 'Cifrele de sub cod')}
          </span>
        </label>
        <div className="input">
          <input
            id="barcode"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            enterKeyHint="search"
            // biome-ignore lint/a11y/noAutofocus: the sheet was opened to write this number
            autoFocus
            data-focus
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 14))}
            onKeyDown={(event) => event.key === 'Enter' && ready && look()}
          />
        </div>
      </div>
      <div className="sheet-foot">
        <button type="button" className="button" disabled={!ready} onClick={look}>
          {say('Find the product', 'Caută produsul')}
        </button>
      </div>
    </Sheet>
  );
}

/** Reads a barcode, finds the product, and gives it further. */
function useScanner(found: (food: Food) => void) {
  const [busy, setBusy] = useState(false);

  const look = async (code: string) => {
    const known = foods.get().find((food) => food.barcode === code);
    if (known) return found(known);
    setBusy(true);
    try {
      const food = await findBarcode(code);
      if (food) return found(food);
      toast(
        say(
          'This product is not in Open Food Facts. You can copy it from the label.',
          'Produsul nu este în Open Food Facts. Îl poți scrie de pe etichetă.',
        ),
      );
      openFoodForm({ barcode: code, done: found });
    } catch {
      toast(
        say(
          'Could not look up the product. Check your internet connection.',
          'Nu am putut căuta produsul. Verifică internetul.',
        ),
        {
          label: say('Try again', 'Încearcă iar'),
          run: () => look(code),
        },
      );
    } finally {
      setBusy(false);
    }
  };
  const type = (why?: string) =>
    openSheet((close) => <TypeCode why={why} close={close} done={look} />);

  const scan = async () => {
    if (!isPhone) return type();
    const result = await scanBarcode(() =>
      toast(
        say(
          'The phone is getting the barcode reader ready.',
          'Telefonul pregătește cititorul de coduri.',
        ),
      ),
    );
    if ('code' in result) return look(result.code);
    if (result.problem === 'closed') return;
    type(
      result.problem === 'installing'
        ? say(
            'The barcode reader is still downloading. Until then, type the code here.',
            'Cititorul de coduri încă se descarcă. Până atunci scrie codul aici.',
          )
        : say(
            'The barcode reader does not work on this phone. Type the code here.',
            'Cititorul de coduri nu merge pe acest telefon. Scrie codul aici.',
          ),
    );
  };
  return { scan, busy };
}

/** The search over everything: recipes, foods on the phone, and products online. */
function Results({
  query,
  pick,
  quick,
  pickRecipe,
}: {
  query: string;
  pick: (food: Food) => void;
  quick?: (food: Food) => void;
  pickRecipe?: (recipe: Recipe) => void;
}) {
  const asked = useDeferredValue(query);
  const all = useFoods();
  const cooked = recipes.use();
  const { online, ask } = useOnline(query);
  const found = useMemo(() => search(asked, all, readFood).slice(0, 40), [asked, all]);
  const meals = useMemo(
    () => (pickRecipe ? search(asked, cooked, (recipe) => [recipe.name]) : []),
    [asked, cooked, pickRecipe],
  );
  const row = (food: Food) => {
    // Where a plus adds at once, the row says how much it adds.
    const grams = quick ? usualGrams(food) : 100;
    return (
      <FoodRow
        key={food.id}
        name={food.name}
        detail={foodDetail(food, grams)}
        kcal={amountOf(food, grams).kcal}
        onPress={() => pick(food)}
        onAdd={quick && (() => quick(food))}
      />
    );
  };
  const here = new Set(found.map((food) => food.id));
  return (
    <>
      <ul>
        {meals.map((recipe) => (
          <FoodRow
            key={recipe.id}
            name={recipe.name}
            detail={`${say('Recipe', 'Rețetă')} · ${portionsText(recipe)}`}
            kcal={recipePortion(recipe).kcal}
            onPress={() => pickRecipe?.(recipe)}
          />
        ))}
        {found.map(row)}
      </ul>
      {found.length + meals.length === 0 && (
        <p className="note">
          {say(
            'Nothing with this name among the foods on the phone.',
            'Nimic cu acest nume printre alimentele de pe telefon.',
          )}
        </p>
      )}
      {online.state === 'asleep' && (
        <button type="button" className="row online" onClick={ask}>
          <Icon name="search" />
          <span className="grow">
            {say(`Search stores for “${query.trim()}”`, `Caută „${query.trim()}” în magazine`)}
            <small>
              {say(
                'Packaged products from Open Food Facts, needs internet',
                'Produse ambalate din Open Food Facts, cu internet',
              )}
            </small>
          </span>
        </button>
      )}
      {online.state === 'busy' && <Waiting />}
      {online.state === 'failed' && (
        <Empty
          title={say('No answer', 'Fără răspuns')}
          text={say(
            'Check your internet connection and try again.',
            'Verifică internetul și încearcă din nou.',
          )}
        >
          <button type="button" className="button plain" onClick={ask}>
            {say('Try again', 'Încearcă din nou')}
          </button>
        </Empty>
      )}
      {online.state === 'ready' && (
        <>
          <h2 className="list-head">{say('From Open Food Facts', 'Din Open Food Facts')}</h2>
          <ul>{online.found.filter((food) => !here.has(food.id)).map(row)}</ul>
          {online.found.length === 0 && (
            <p className="note">{say('Not there either.', 'Nici acolo nu apare.')}</p>
          )}
        </>
      )}
      <button
        type="button"
        className="row online"
        onClick={() => openFoodForm({ name: query.trim(), done: pick })}
      >
        <Icon name="add" />
        <span className="grow">
          {say(`Add “${query.trim()}” by hand`, `Adaugă „${query.trim()}” de mână`)}
        </span>
      </button>
    </>
  );
}

function Waiting() {
  return (
    <div className="waiting" role="status">
      <span className="unseen">{say('Searching', 'Caut')}</span>
      {[0, 1, 2, 3].map((row) => (
        <div key={row}>
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}

export const openFood = (place: Place) =>
  openRise((close) => <FoodPage place={place} close={close} />, 'food');

function FoodPage({ place, close }: { place: Place; close: () => void }) {
  const list = diary.use();
  const cooked = recipes.use();
  const own = foods.use();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('recent');
  const [added, setAdded] = useState<string[]>([]);
  // The order stays the same while the page is open, so rows do not move under the finger.
  const [recent] = useState(() => habits(list, place.slot, Date.now()).slice(0, 40));

  const count = list.filter((entry) => added.includes(entry.id));
  const note = (entry: DiaryEntry) => setAdded((old) => [...old, entry.id]);
  const quickly = (entry: DiaryEntry) => {
    tapLight();
    note(entry);
    toast(`${entryName(entry)}, ${amountText(entry)}`, {
      label: say('Edit', 'Schimbă'),
      run: () => openEntry(entry),
    });
  };
  const pick = (food: Food) => openAmount(food, place, note);
  const quick = (food: Food) => quickly(eat(food, usualGrams(food), place));
  const pickRecipe = (recipe: Recipe) => openPortions(recipe, place, note);
  const { scan, busy } = useScanner(pick);

  const again = (entry: DiaryEntry) => {
    const food = foodOf(entry.foodId);
    const recipe = recipes.find(entry.recipeId);
    if (food) pick(food);
    else if (recipe) pickRecipe(recipe);
    else quickly(eatAgain(entry, place));
  };

  return (
    <Screen
      title={SLOTS[place.slot]}
      large={false}
      back={close}
      backIcon="close"
      className="foods"
      actions={
        <button type="button" className="text-button" onClick={() => openNumbers(place, note)}>
          {say('Quick calories', 'Doar calorii')}
        </button>
      }
      head={
        <>
          <SearchField
            value={query}
            onChange={setQuery}
            label={say('Search for a food', 'Caută un aliment')}
            action={
              <IconButton
                icon="barcode_scanner"
                label={say('Scan the barcode', 'Scanează codul de bare')}
                onClick={scan}
                disabled={busy}
                accent
              />
            }
          />
          {!query.trim() && (
            <Segments label={say('List', 'Lista')} value={tab} options={TABS()} onChange={setTab} />
          )}
        </>
      }
      foot={
        count.length > 0 && (
          <div className="page-foot added">
            <span className="grow">
              <b>{formatWhole(count.reduce((all, entry) => all + entry.kcal, 0))} kcal</b>
              <small>{say('added now', 'adăugate acum')}</small>
            </span>
            <button type="button" className="button" onClick={close}>
              {say('Done', 'Gata')}
            </button>
          </div>
        )
      }
    >
      {busy && <Waiting />}
      {query.trim() ? (
        <Results query={query} pick={pick} quick={quick} pickRecipe={pickRecipe} />
      ) : (
        <>
          {tab === 'recent' &&
            (recent.length ? (
              <ul>
                {recent.map((entry) => (
                  <FoodRow
                    key={entry.id}
                    name={entryName(entry)}
                    detail={amountText(entry)}
                    kcal={entry.kcal}
                    onPress={() => again(entry)}
                    onAdd={() => quickly(eatAgain(entry, place))}
                    addLabel={say(
                      `Add ${entryName(entry)} again`,
                      `Adaugă din nou ${entryName(entry)}`,
                    )}
                  />
                ))}
              </ul>
            ) : (
              <Empty
                title={say('Find your first food', 'Caută primul aliment')}
                text={say(
                  'Type its name or scan the barcode. What you eat often will then show up here.',
                  'Scrie-i numele sau scanează codul de bare. Ce mănânci des apare apoi aici.',
                )}
              />
            ))}
          {tab === 'recipes' && (
            <>
              <button type="button" className="row online" onClick={() => openRecipe()}>
                <Icon name="add" />
                <span className="grow">{say('New recipe', 'Rețetă nouă')}</span>
              </button>
              <ul>
                {cooked.map((recipe) => (
                  <li key={recipe.id} className="food">
                    <button
                      type="button"
                      className="row row-main"
                      onClick={() => pickRecipe(recipe)}
                    >
                      <span className="grow">
                        <span className="food-name">{recipe.name}</span>
                        <small>{portionsText(recipe)}</small>
                      </span>
                    </button>
                    <IconButton
                      icon="edit"
                      label={say(`Edit recipe ${recipe.name}`, `Schimbă rețeta ${recipe.name}`)}
                      onClick={() => openRecipe(recipe.id)}
                    />
                  </li>
                ))}
              </ul>
              {cooked.length === 0 && (
                <Empty
                  title={say('No recipes', 'Nicio rețetă')}
                  text={say(
                    'Enter the ingredients once, then add a serving with one tap.',
                    'Pune ingredientele o dată, apoi adaugi porția dintr-o atingere.',
                  )}
                />
              )}
            </>
          )}
          {tab === 'own' && (
            <>
              <button
                type="button"
                className="row online"
                onClick={() => openFoodForm({ done: pick })}
              >
                <Icon name="add" />
                <span className="grow">{say('New food', 'Aliment nou')}</span>
              </button>
              <ul>
                {own.map((food) => (
                  <li key={food.id} className="food">
                    <button type="button" className="row row-main" onClick={() => pick(food)}>
                      <span className="grow">
                        <span className="food-name">{food.name}</span>
                        <small>{foodDetail(food)}</small>
                      </span>
                      <span className="end">{formatWhole(food.per100.kcal)}</span>
                    </button>
                    <IconButton
                      icon="edit"
                      label={say(`Edit ${food.name}`, `Schimbă ${food.name}`)}
                      onClick={() => openFoodForm({ old: food })}
                    />
                  </li>
                ))}
              </ul>
              {own.length === 0 && (
                <Empty
                  title={say('No foods of your own', 'Niciun aliment al tău')}
                  text={say(
                    'Foods you typed in and products you scanned are kept here.',
                    'Aici stau alimentele scrise de tine și produsele scanate.',
                  )}
                />
              )}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

function PickFoodPage({ done, close }: { done: (food: Food) => void; close: () => void }) {
  const [query, setQuery] = useState('');
  const all = useFoods();
  const pick = (food: Food) => {
    close();
    done(food);
  };
  const { scan, busy } = useScanner(pick);
  return (
    <Screen
      title={say('Choose an ingredient', 'Alege un ingredient')}
      large={false}
      back={close}
      className="foods"
      head={
        <SearchField
          value={query}
          onChange={setQuery}
          label={say('Search for a food', 'Caută un aliment')}
          action={
            <IconButton
              icon="barcode_scanner"
              label={say('Scan the barcode', 'Scanează codul de bare')}
              onClick={scan}
              disabled={busy}
              accent
            />
          }
        />
      }
    >
      {busy && <Waiting />}
      {query.trim() ? (
        <Results query={query} pick={pick} />
      ) : (
        <ul>
          {all.map((food) => (
            <FoodRow
              key={food.id}
              name={food.name}
              detail={foodDetail(food)}
              kcal={food.per100.kcal}
              onPress={() => pick(food)}
            />
          ))}
        </ul>
      )}
    </Screen>
  );
}

export const pickFood = (done: (food: Food) => void) =>
  openPage((close) => <PickFoodPage done={done} close={close} />, 'pick food');
