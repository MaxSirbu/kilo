import { useEffect, useRef, useState } from 'react';
import { count, formatNumber, formatWhole } from '../core/format.ts';
import { say, texts } from '../core/language.ts';
import {
  type Facts,
  type Grade,
  type Level,
  levelOf,
  type Risk,
  type Score,
} from '../core/score.ts';
import type { MealSlot, Product } from '../core/types.ts';
import { type Additive, additivesOf } from '../data/additives.ts';
import { findBetter, findProduct, scoreOfProduct } from '../data/products.ts';
import { diary, foods, scans } from '../data/store.ts';
import { tapLight } from '../native/phone.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openPage, openRise, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, today } from '../ui/parts.tsx';
import { Waiting } from './FoodPage.tsx';
import { openAmount, openFoodForm } from './FoodSheets.tsx';
import { SLOTS } from './labels.ts';
import { readCode, toastNoAnswer, typeCode } from './scanning.tsx';

/** From best to worst. The color never comes alone, there is always a word next to it. */
type Tone = 'best' | 'fine' | 'some' | 'worst';

const GRADES: Record<Grade, string> = texts({
  excellent: ['Excellent', 'Excelent'],
  good: ['Good', 'Bun'],
  poor: ['Poor', 'Mediocru'],
  bad: ['Bad', 'Slab'],
});
const GRADE_TONE: Record<Grade, Tone> = {
  excellent: 'best',
  good: 'fine',
  poor: 'some',
  bad: 'worst',
};
const LEVELS: Record<Level, string> = texts({
  low: ['Low', 'Cantitate mică'],
  medium: ['Medium', 'Cantitate medie'],
  high: ['High', 'Cantitate mare'],
});
const RISKS: Record<Risk, string> = texts({
  high: ['High risk', 'Risc ridicat'],
  some: ['Some risk', 'Risc moderat'],
  none: ['Nothing flagged', 'Fără semnalări'],
});
const RISK_TONE: Record<Risk, Tone> = { high: 'worst', some: 'some', none: 'best' };

/** The fourteen that a European label must show. */
const ALLERGENS: Record<string, string> = texts({
  gluten: ['gluten', 'gluten'],
  milk: ['milk', 'lapte'],
  eggs: ['eggs', 'ouă'],
  nuts: ['nuts', 'fructe cu coajă'],
  peanuts: ['peanuts', 'arahide'],
  soybeans: ['soy', 'soia'],
  fish: ['fish', 'pește'],
  crustaceans: ['crustaceans', 'crustacee'],
  molluscs: ['molluscs', 'moluște'],
  celery: ['celery', 'țelină'],
  mustard: ['mustard', 'muștar'],
  'sesame-seeds': ['sesame', 'susan'],
  'sulphur-dioxide-and-sulphites': ['sulfites', 'sulfiți'],
  lupin: ['lupin', 'lupin'],
});
const allergenName = (tag: string) => {
  const key = tag.replace(/^\w\w:/, '');
  return ALLERGENS[key] ?? key.replace(/-/g, ' ');
};

const Dot = ({ tone }: { tone?: Tone }) => <i className={`dot ${tone ?? 'none'}`} />;

function Picture({ product, size }: { product: Product; size: number }) {
  const [gone, setGone] = useState(false);
  return (
    <span className="product-picture" style={{ width: size, height: size }}>
      {product.picture && !gone ? (
        <img src={product.picture} alt="" loading="lazy" onError={() => setGone(true)} />
      ) : (
        <Icon name="restaurant" />
      )}
    </span>
  );
}

const underName = (product: Product) =>
  [product.brand, product.quantity].filter(Boolean).join(' · ');

const FACTS = () =>
  [
    ['kcal', say('Calories', 'Calorii')],
    ['sugars', say('Sugar', 'Zahăr')],
    ['saturated', say('Saturated fat', 'Grăsimi saturate')],
    ['salt', say('Salt', 'Sare')],
    ['fat', say('Fat', 'Grăsimi')],
    ['carbs', say('Carbs', 'Carbohidrați')],
    ['protein', say('Protein', 'Proteine')],
    ['fiber', say('Fiber', 'Fibre')],
  ] as const satisfies readonly (readonly [keyof Facts, string])[];

/** A lot of sugar is bad news, a lot of fiber is good news. */
function toneOf(key: keyof Facts, level: Level): Tone | undefined {
  if (key === 'fiber' || key === 'protein') {
    return level === 'high' ? 'best' : level === 'medium' ? 'fine' : undefined;
  }
  return level === 'high' ? 'worst' : level === 'medium' ? 'some' : 'best';
}

function Nutrition({ product }: { product: Product }) {
  const drink = product.kind === 'drink' || product.kind === 'water';
  const { facts } = product;
  return (
    <section>
      <h2 className="heading">
        {say('Nutrition', 'Valori nutriționale')}
        <small>{drink ? say('per 100 ml', 'la 100 ml') : say('per 100 g', 'la 100 g')}</small>
      </h2>
      {Object.keys(facts).length === 0 ? (
        <p className="note">
          {say(
            'Nobody has added the values of this product yet.',
            'Nimeni nu a adăugat încă valorile acestui produs.',
          )}
        </p>
      ) : (
        <dl className="nutrition">
          {FACTS().map(([key, label]) => {
            const value = facts[key];
            const level = levelOf(key, facts, drink);
            return (
              <div key={key}>
                <dt>
                  {label}
                  {level && <small>{LEVELS[level]}</small>}
                </dt>
                <dd>
                  {value === undefined
                    ? '–'
                    : key === 'kcal'
                      ? `${formatWhole(value)} kcal`
                      : `${formatNumber(value)} g`}
                  <Dot tone={level && toneOf(key, level)} />
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}

const openAdditive = (additive: Additive) =>
  openSheet((close) => (
    <Sheet title={`${additive.number} ${additive.name}`.trim()} close={close}>
      <p className="verdict">
        <Dot tone={RISK_TONE[additive.risk]} />
        {RISKS[additive.risk]}
        {additive.job && <span className="soft"> · {additive.job}</span>}
      </p>
      <p className="sheet-text">
        {additive.why ??
          say(
            'It is not among the additives this app warns about. That does not mean it was proven harmless for everybody.',
            'Nu este printre aditivii despre care avertizează aplicația. Asta nu înseamnă că s-a dovedit inofensiv pentru oricine.',
          )}
      </p>
      {additive.risk !== 'none' && (
        <p className="sheet-text soft">
          {say(
            'The risk depends on how much and how often you eat it. A single product is not a danger.',
            'Riscul depinde de cât și cât de des mănânci. Un singur produs nu este un pericol.',
          )}
        </p>
      )}
    </Sheet>
  ));

function Additives({ product }: { product: Product }) {
  const list = product.additives && additivesOf(product.additives);
  return (
    <section>
      <h2 className="heading">
        {say('Additives', 'Aditivi')}
        {list && list.length > 0 && <small>{list.length}</small>}
      </h2>
      {!list && (
        <p className="note">
          {product.ingredients
            ? say(
                'The list of ingredients could not be read, so the additives are not known. Look for E numbers in the list below or on the label.',
                'Lista de ingrediente nu a putut fi citită, așa că aditivii nu se cunosc. Caută numerele E în lista de mai jos sau pe etichetă.',
              )
            : say(
                'The ingredients are not in the database, so the additives are not known. Look on the label.',
                'Ingredientele nu sunt în baza de date, așa că aditivii nu se cunosc. Uită-te pe etichetă.',
              )}
        </p>
      )}
      {list?.length === 0 && (
        <p className="verdict">
          <Dot tone="best" />
          {say('No additives found', 'Niciun aditiv găsit')}
        </p>
      )}
      {list?.map((additive) => (
        <button
          key={additive.id}
          type="button"
          className="row additive"
          onClick={() => openAdditive(additive)}
        >
          <span className="grow">
            {additive.number} {additive.name}
            <small>{[RISKS[additive.risk], additive.job].filter(Boolean).join(' · ')}</small>
          </span>
          <Dot tone={RISK_TONE[additive.risk]} />
        </button>
      ))}
      {product.partly && (
        <p className="note small">
          {say(
            'Some ingredients could not be read, so there may be more.',
            'Unele ingrediente nu au putut fi citite, așa că pot fi mai mulți.',
          )}
        </p>
      )}
    </section>
  );
}

type Found = { state: 'busy' | 'failed' } | { state: 'ready'; list: Product[] };

/** The search leaves out the allergens, so the page of another product reads it again. */
async function openWhole(id: string) {
  try {
    const product = await findProduct(id);
    if (product) openProduct(product);
  } catch {
    toastNoAnswer(() => openWhole(id));
  }
}

function Better({ product }: { product: Product }) {
  const [found, setFound] = useState<Found>({ state: 'busy' });
  const [times, setTimes] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    setFound({ state: 'busy' });
    findBetter(product, stop.signal).then(
      (list) => !stop.signal.aborted && setFound({ state: 'ready', list }),
      () => !stop.signal.aborted && setFound({ state: 'failed' }),
    );
    return () => stop.abort();
  }, [product, times]);
  return (
    <section>
      <h2 className="heading">{say('Better choices', 'Alegeri mai bune')}</h2>
      {found.state === 'busy' && <Waiting rows={2} />}
      {found.state === 'failed' && (
        <p className="note">
          {say('No answer from the internet.', 'Fără răspuns de pe internet.')}{' '}
          <button type="button" className="text-button" onClick={() => setTimes(times + 1)}>
            {say('Try again', 'Încearcă iar')}
          </button>
        </p>
      )}
      {found.state === 'ready' && found.list.length === 0 && (
        <p className="note">
          {say(
            'No similar product with a clearly better score was found.',
            'Nu am găsit un produs asemănător cu un scor clar mai bun.',
          )}
        </p>
      )}
      {found.state === 'ready' &&
        found.list.map((one) => (
          <ProductRow key={one.id} product={one} onPress={() => openWhole(one.id)} />
        ))}
    </section>
  );
}

function Ingredients({ product }: { product: Product }) {
  const { allergens, ingredients, nova } = product;
  if (!ingredients && !allergens.length && nova !== 4) return null;
  return (
    <section>
      <h2 className="heading">{say('Ingredients', 'Ingrediente')}</h2>
      {nova === 4 && (
        <p className="note">
          {say('Ultra-processed food (NOVA group 4).', 'Aliment ultraprocesat (grupa NOVA 4).')}
        </p>
      )}
      {allergens.length > 0 && (
        <p className="note strong">
          {say('Contains:', 'Conține:')} {allergens.map(allergenName).join(', ')}
        </p>
      )}
      {ingredients && <p className="note">{ingredients}</p>}
    </section>
  );
}

const openHow = (score: Score) =>
  openSheet((close) => (
    <Sheet title={say('How the score is made', 'Cum se face scorul')} close={close}>
      <dl className="nutrition">
        <div>
          <dt>{say('Nutrition', 'Valori nutriționale')}</dt>
          <dd>{score.nutrition} / 60</dd>
        </div>
        <div>
          <dt>{say('Additives', 'Aditivi')}</dt>
          <dd>{score.additives ?? '?'} / 30</dd>
        </div>
        <div>
          <dt>{say('Organic label', 'Etichetă bio')}</dt>
          <dd>{score.organic} / 10</dd>
        </div>
      </dl>
      {score.additives === undefined && (
        <p className="sheet-text">
          {say(
            'The additives are not known, so half of their points were counted.',
            'Aditivii nu se cunosc, așa că am socotit jumătate din punctele lor.',
          )}
        </p>
      )}
      {score.capped && (
        <p className="sheet-text">
          {say(
            'An additive of high risk keeps the score below 50.',
            'Un aditiv cu risc ridicat ține scorul sub 50.',
          )}
        </p>
      )}
      <p className="sheet-text soft">
        {say(
          'The nutrition part follows Nutri-Score. The risks of additives come from what EFSA and the WHO published. It is a guide for comparing products, not medical advice.',
          'Partea nutrițională urmează Nutri-Score. Riscurile aditivilor vin din ce au publicat EFSA și OMS. Este un ghid pentru a compara produse, nu un sfat medical.',
        )}
      </p>
    </Sheet>
  ));

const mealNow = (hour = new Date().getHours()): MealSlot =>
  hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : hour < 18 ? 'snack' : 'dinner';

export const openProduct = (product: Product, again?: () => void) =>
  openPage(
    (close) => <ProductPage product={product} again={again} close={close} />,
    `product ${product.id}`,
  );

function ProductPage({
  product,
  again,
  close,
}: {
  product: Product;
  /** Scans the next one. */
  again?: () => void;
  close: () => void;
}) {
  const score = scoreOfProduct(product);
  const { food } = product;
  const add = () => {
    if (!food) return;
    openAmount(food, { day: today.get(), slot: mealNow() }, (entry) => {
      tapLight();
      const text = `${formatWhole(entry.kcal)} kcal`;
      toast(`${SLOTS[entry.slot]}: ${say(`added ${text}.`, `am adăugat ${text}.`)}`, {
        label: say('Undo', 'Anulează'),
        run: () => diary.remove(entry.id),
      });
    });
  };
  return (
    <Screen
      title={say('Product', 'Produs')}
      large={false}
      back={close}
      className="product"
      actions={
        again && (
          <IconButton
            icon="barcode_scanner"
            label={say('Scan another product', 'Scanează alt produs')}
            accent
            onClick={() => {
              close();
              again();
            }}
          />
        )
      }
      foot={
        food && (
          <div className="page-foot">
            <button type="button" className="button wide" onClick={add}>
              <Icon name="add" />
              {say('Add to the day', 'Adaugă la zi')}
            </button>
          </div>
        )
      }
    >
      <header className="product-head">
        <Picture product={product} size={96} />
        <div>
          <h1>{product.name}</h1>
          <p className="soft">{underName(product)}</p>
        </div>
      </header>
      {score ? (
        <button type="button" className="card score" onClick={() => openHow(score)}>
          <Dot tone={GRADE_TONE[score.grade]} />
          <span className="grow">
            <b>{GRADES[score.grade]}</b>
            <small>
              {score.additives === undefined
                ? say('Without the additives, not known', 'Fără aditivi, nu se cunosc')
                : say('How the score is made', 'Cum se face scorul')}
            </small>
          </span>
          <span className="score-value">
            <b>{score.value}</b> / 100
          </span>
          <Icon name="chevron_right" />
        </button>
      ) : (
        <p className="note">
          {say(
            'Not enough is known about this product for a score.',
            'Nu se știe destul despre acest produs pentru un scor.',
          )}
        </p>
      )}
      <Nutrition product={product} />
      <Additives product={product} />
      {score && score.value < 75 && product.categories.length > 0 && <Better product={product} />}
      <Ingredients product={product} />
      <p className="note small soft credit">
        {say(
          'Data and picture from Open Food Facts, written by volunteers. The label on the product is always right.',
          'Date și poză din Open Food Facts, scrise de voluntari. Eticheta de pe produs are mereu dreptate.',
        )}
      </p>
    </Screen>
  );
}

function ProductRow({ product, onPress }: { product: Product; onPress: () => void }) {
  const score = scoreOfProduct(product);
  return (
    <button type="button" className="row product-row" onClick={onPress}>
      <Picture product={product} size={48} />
      <span className="grow">
        <span className="food-name">{product.name}</span>
        <small>{underName(product)}</small>
      </span>
      <span className="product-score">
        {score ? (
          <>
            <b>{score.value}</b>
            <small>{GRADES[score.grade]}</small>
          </>
        ) : (
          <small>{say('No score', 'Fără scor')}</small>
        )}
      </span>
      <Dot tone={score && GRADE_TONE[score.grade]} />
    </button>
  );
}

const KEPT = 200;

/** The page of the scanner: the camera opens by itself and what was scanned stays in a list. */
export const openScan = () => openRise((close) => <ScanPage close={close} />, 'scan');

function ScanPage({ close }: { close: () => void }) {
  const list = scans.use();
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState<string>();

  const show = (product: Product) => openProduct(product, scan);
  const look = async (code: string) => {
    setMissing(undefined);
    setBusy(true);
    try {
      const product = await findProduct(code);
      if (!product) return setMissing(code);
      scans.put(product);
      const old = scans.get().slice(KEPT);
      if (old.length) scans.remove(...old.map((one) => one.id));
      tapLight();
      show(product);
    } catch {
      // Without internet, what was seen before is better than nothing.
      const seen = scans.find(code) ?? scans.find(`0${code}`);
      if (seen) show(seen);
      else toastNoAnswer(() => look(code));
    } finally {
      setBusy(false);
    }
  };
  const scan = () => readCode(look);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    scan();
  }, []);

  const own = missing && foods.get().find((food) => food.barcode === missing);
  const write = () => {
    const done = () => toast(say('Saved in My foods.', 'Salvat la „Ale mele”.'));
    openFoodForm(own ? { old: own, done } : { barcode: missing, done });
  };
  return (
    <Screen
      title={say('Scanned products', 'Produse scanate')}
      large={false}
      back={close}
      backIcon="close"
      actions={
        list.length > 0 && (
          <IconButton
            icon="delete"
            label={say('Clear the list', 'Golește lista')}
            onClick={() => {
              const all = [...list];
              scans.remove(...all.map((one) => one.id));
              toast(
                say(
                  `${count(all.length, 'product', 'products')} removed.`,
                  `Am șters ${count(all.length, 'produs', 'produse')}.`,
                ),
                { label: say('Undo', 'Anulează'), run: () => scans.put(...all) },
              );
            }}
          />
        )
      }
      foot={
        <div className="page-foot scan-foot">
          <button type="button" className="button quiet" onClick={() => typeCode(look)}>
            {say('Type the code', 'Scrie codul')}
          </button>
          <button type="button" className="button" disabled={busy} onClick={scan}>
            <Icon name="barcode_scanner" />
            {say('Scan', 'Scanează')}
          </button>
        </div>
      }
    >
      {busy && <Waiting rows={1} />}
      {missing && !busy && (
        <div className="card missing">
          <b>{say('Not in Open Food Facts', 'Nu este în Open Food Facts')}</b>
          <p className="soft">
            {say(
              `Nobody has added the product with the code ${missing} yet. You can copy its calories from the label.`,
              `Nimeni nu a adăugat încă produsul cu codul ${missing}. Îi poți scrie caloriile de pe etichetă.`,
            )}
          </p>
          <button type="button" className="text-button" onClick={write}>
            {own ? say('Open my food', 'Deschide alimentul meu') : say('Write it down', 'Scrie-l')}
          </button>
        </div>
      )}
      {list.map((product) => (
        <ProductRow key={product.id} product={product} onPress={() => show(product)} />
      ))}
      {list.length === 0 && !busy && !missing && (
        <Empty
          title={say('Scan something from the shelf', 'Scanează ceva de pe raft')}
          text={say(
            'You see its nutrition values, its additives and a score from 0 to 100. Food and drinks, with internet.',
            'Îi vezi valorile nutriționale, aditivii și un scor de la 0 la 100. Alimente și băuturi, cu internet.',
          )}
        />
      )}
    </Screen>
  );
}
