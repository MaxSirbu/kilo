import { say } from '../core/language.ts';
import { active, createStore } from '../data/store.ts';
import { isPhone } from '../native/phone.ts';
import { Updater } from '../native/updater.ts';
import { ask, toast } from '../ui/layers.tsx';

/**
 * The phone looks for new versions by itself and installs them while nobody uses the app. This is
 * for someone who has the app open, and for the first time, when Android wants a permission.
 */

const CHECK_EVERY = 60 * 60_000;
const failed = () =>
  say(
    'The new version could not be installed. Check your internet connection and try again.',
    'Versiunea nouă nu s-a putut instala. Verifică internetul și încearcă din nou.',
  );

/** The version that can be installed. */
export const newVersion = createStore<string | null>(null);
export const installing = createStore(false);

let checked = 0;
let allowed = false;
let offered: string | null = null;

/** Said once. After that it stays in the settings. */
function offer() {
  const version = newVersion.get();
  if (!version || version === offered || active.get() || document.visibilityState !== 'visible')
    return;
  offered = version;
  toast(say(`Kilo ${version} is available.`, `A apărut Kilo ${version}.`), {
    label: say('Install', 'Instalează'),
    run: installUpdate,
  });
}

export async function lookForUpdate(): Promise<string | null> {
  const found = await Updater.check();
  checked = Date.now();
  allowed = found.allowed;
  newVersion.set(found.version);
  return found.version;
}

export function followUpdates() {
  if (!isPhone) return;
  let training: boolean | undefined;
  const tell = () => {
    const now = active.get() !== null;
    if (now === training) return;
    training = now;
    Updater.workout({ active: now }).catch(() => {});
    offer();
  };
  active.subscribe(tell);
  tell();

  Updater.addListener('refused', () => installing.set(false));
  Updater.addListener('failed', () => {
    installing.set(false);
    toast(failed());
  });
  const look = () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - checked < CHECK_EVERY) return offer();
    // Without internet there is nothing to say, it looks again later.
    lookForUpdate().then(offer, () => {});
  };
  document.addEventListener('visibilitychange', look);
  look();
}

export async function installUpdate() {
  if (installing.get()) return;
  if (active.get())
    return toast(
      say(
        'Finish your workout first: installing closes the app.',
        'Termină întâi antrenamentul: instalarea închide aplicația.',
      ),
    );
  try {
    if (!allowed) {
      const yes = await ask({
        title: say('Allow updates', 'Permite actualizările'),
        text: say(
          'Android asks for this permission only once. Turn on “Allow from this source”, then come back to Kilo. From then on it updates itself.',
          'Android cere o singură dată voie pentru asta. Pornește „Permite din această sursă”, apoi revino în Kilo. De acum înainte se actualizează singură.',
        ),
        yes: say('Open settings', 'Deschide setările'),
      });
      if (!yes) return;
      ({ allowed } = await Updater.allow());
      if (!allowed) return;
    }
    installing.set(true);
    toast(
      say(
        'Downloading. The app closes when it is ready, then you open it again.',
        'Se descarcă. Aplicația se închide când e gata, apoi o deschizi din nou.',
      ),
    );
    const { started } = await Updater.install();
    if (!started) installing.set(false);
  } catch {
    installing.set(false);
    toast(failed());
  }
}
