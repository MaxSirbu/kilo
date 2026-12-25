import { useState } from 'react';
import { formatNumber, formatWhole } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { amountOf, recipePortion, recipeTotal } from '../core/nutrition.ts';
import type { Recipe } from '../core/types.ts';
import { recipes } from '../data/store.ts';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { ask, openPage, toast } from '../ui/layers.tsx';
import { NumberField, Screen, TextField } from '../ui/parts.tsx';
import { pickFood } from './FoodPage.tsx';
import { openGrams, usualGrams, Values } from './FoodSheets.tsx';

export const openRecipe = (id?: string) =>
  openPage((close) => <RecipePage id={id} close={close} />, 'recipe');

function RecipePage({ id, close }: { id?: string; close: () => void }) {
  const old = recipes.find(id);
  const [recipe, setRecipe] = useState<Recipe>(
    () => old ?? { id: newId(), name: '', portions: 1, items: [] },
  );
  const ready = recipe.name.trim() !== '' && recipe.items.length > 0 && recipe.portions > 0;
  const changed = JSON.stringify(recipe) !== JSON.stringify(old);

  const leave = async () => {
    if (changed && recipe.items.length > 0) {
      const yes = await ask({
        title: 'Ieși fără să salvezi?',
        text: 'Schimbările din rețetă se pierd.',
        yes: 'Ieși',
        no: 'Rămâi',
        bad: true,
      });
      if (!yes) return;
    }
    close();
  };

  const setItem = (at: number, grams: number) =>
    setRecipe((now) => ({
      ...now,
      items: now.items.map((item, place) => (place === at ? { ...item, grams } : item)),
    }));

  return (
    <Screen
      title={old ? 'Schimbă rețeta' : 'Rețetă nouă'}
      large={false}
      back={leave}
      actions={
        old && (
          <IconButton
            icon="delete"
            label="Șterge rețeta"
            onClick={() => {
              recipes.remove(old.id);
              close();
              toast('Rețeta a fost ștearsă.', {
                label: 'Anulează',
                run: () => recipes.put(old),
              });
            }}
          />
        )
      }
      foot={
        <div className="page-foot">
          <button
            type="button"
            className="button wide"
            disabled={!ready}
            onClick={() => {
              recipes.put({ ...recipe, name: recipe.name.trim() });
              close();
              toast('Rețeta a fost salvată.');
            }}
          >
            Salvează rețeta
          </button>
        </div>
      }
    >
      <TextField
        label="Nume"
        value={recipe.name}
        onChange={(name) => setRecipe((now) => ({ ...now, name }))}
        focus={!old}
      />
      <NumberField
        label="Câte porții ies"
        value={recipe.portions || undefined}
        onChange={(portions) => setRecipe((now) => ({ ...now, portions: portions ?? 0 }))}
      />
      <h2 className="heading">Ingrediente</h2>
      <ul className="lines">
        {recipe.items.map((item, at) => (
          <li key={at} className="food">
            <button
              type="button"
              className="row row-main"
              onClick={() => openGrams(item.food, item.grams, (grams) => setItem(at, grams))}
            >
              <span className="grow">
                <span className="food-name">{item.food.name}</span>
                <small>
                  {formatNumber(Math.round(item.grams))} {item.food.unit}
                </small>
              </span>
              <span className="end">{formatWhole(amountOf(item.food, item.grams).kcal)}</span>
            </button>
            <IconButton
              icon="close"
              label={`Scoate ${item.food.name}`}
              onClick={() =>
                setRecipe((now) => ({
                  ...now,
                  items: now.items.filter((_, place) => place !== at),
                }))
              }
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="row online"
        onClick={() =>
          pickFood((food) =>
            openGrams(food, usualGrams(food), (grams) =>
              setRecipe((now) => ({ ...now, items: [...now.items, { food, grams }] })),
            ),
          )
        }
      >
        <Icon name="add" />
        <span className="grow">Adaugă un ingredient</span>
      </button>
      {recipe.items.length > 0 && (
        <>
          <h2 className="heading">O porție</h2>
          <Values value={recipePortion(recipe)} />
          {recipe.portions > 1 && (
            <p className="note small">
              Toată rețeta: {formatWhole(recipeTotal(recipe).kcal)} kcal.
            </p>
          )}
        </>
      )}
    </Screen>
  );
}
