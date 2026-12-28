import { useState } from 'react';
import { say } from '../core/language.ts';
import type { Food } from '../core/types.ts';
import { findBarcode } from '../data/products.ts';
import { foods } from '../data/store.ts';
import { isPhone } from '../native/phone.ts';
import { scanBarcode } from '../native/scanner.ts';
import { openSheet, Sheet, toast } from '../ui/layers.tsx';
import { openFoodForm } from './FoodSheets.tsx';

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

export const typeCode = (done: (code: string) => void, why?: string) =>
  openSheet((close) => <TypeCode why={why} close={close} done={done} />);

/** Opens the camera and gives the code further. Where there is no reader, the code is typed. */
export async function readCode(done: (code: string) => void) {
  if (!isPhone) return typeCode(done);
  const result = await scanBarcode(() =>
    toast(
      say(
        'The phone is getting the barcode reader ready.',
        'Telefonul pregătește cititorul de coduri.',
      ),
    ),
  );
  if ('code' in result) return done(result.code);
  if (result.problem === 'closed') return;
  typeCode(
    done,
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
}

export const toastNoAnswer = (again: () => void) =>
  toast(
    say(
      'Could not look up the product. Check your internet connection.',
      'Nu am putut căuta produsul. Verifică internetul.',
    ),
    { label: say('Try again', 'Încearcă iar'), run: again },
  );

/** Reads a barcode, finds the food, and gives it further. */
export function useScanner(found: (food: Food) => void) {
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
      toastNoAnswer(() => look(code));
    } finally {
      setBusy(false);
    }
  };
  return { scan: () => readCode(look), busy };
}
