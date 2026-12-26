import { useState } from 'react';
import { formatNumber, formatWhole } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import { amountOf, recipePortion, recipeTotal } from '../core/nutrition.ts';
import type { Recipe } from '../core/types.ts';
import { listedFood } from '../data/foods.ts';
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
        title: say('Leave without saving?', 'Ieși fără să salvezi?'),
        text: say('Your changes to the recipe will be lost.', 'Schimbările din rețetă se pierd.'),
        yes: say('Leave', 'Ieși'),
        no: say('Stay', 'Rămâi'),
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
      title={old ? say('Edit recipe', 'Schimbă rețeta') : say('New recipe', 'Rețetă nouă')}
      large={false}
      back={leave}
      actions={
        old && (
          <IconButton
            icon="delete"
            label={say('Delete the recipe', 'Șterge rețeta')}
            onClick={() => {
              recipes.remove(old.id);
              close();
              toast(say('Recipe deleted.', 'Rețeta a fost ștearsă.'), {
                label: say('Undo', 'Anulează'),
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
              toast(say('Recipe saved.', 'Rețeta a fost salvată.'));
            }}
          >
            {say('Save recipe', 'Salvează rețeta')}
          </button>
        </div>
      }
    >
      <TextField
        label={say('Name', 'Nume')}
        value={recipe.name}
        onChange={(name) => setRecipe((now) => ({ ...now, name }))}
        focus={!old}
      />
      <NumberField
        label={say('Servings it makes', 'Câte porții ies')}
        value={recipe.portions || undefined}
        onChange={(portions) => setRecipe((now) => ({ ...now, portions: portions ?? 0 }))}
      />
      <h2 className="heading">{say('Ingredients', 'Ingrediente')}</h2>
      <ul className="lines">
        {recipe.items.map((item, at) => {
          const food = listedFood(item.food.id) ?? item.food;
          return (
            <li key={at} className="food">
              <button
                type="button"
                className="row row-main"
                onClick={() => openGrams(food, item.grams, (grams) => setItem(at, grams))}
              >
                <span className="grow">
                  <span className="food-name">{food.name}</span>
                  <small>
                    {formatNumber(Math.round(item.grams))} {food.unit}
                  </small>
                </span>
                <span className="end">{formatWhole(amountOf(food, item.grams).kcal)}</span>
              </button>
              <IconButton
                icon="close"
                label={say(`Remove ${food.name}`, `Scoate ${food.name}`)}
                onClick={() =>
                  setRecipe((now) => ({
                    ...now,
                    items: now.items.filter((_, place) => place !== at),
                  }))
                }
              />
            </li>
          );
        })}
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
        <span className="grow">{say('Add an ingredient', 'Adaugă un ingredient')}</span>
      </button>
      {recipe.items.length > 0 && (
        <>
          <h2 className="heading">{say('One serving', 'O porție')}</h2>
          <Values value={recipePortion(recipe)} />
          {recipe.portions > 1 && (
            <p className="note small">
              {say('Whole recipe:', 'Toată rețeta:')} {formatWhole(recipeTotal(recipe).kcal)} kcal.
            </p>
          )}
        </>
      )}
    </Screen>
  );
}
