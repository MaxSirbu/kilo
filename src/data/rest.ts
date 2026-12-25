import { askForRest, startRest, stopRestAlarm } from '../native/phone.ts';
import { nextSet } from './session.ts';
import { active, settings } from './store.ts';

let shown: number | undefined;

/** Keeps the notification of the phone in step with the rest of the workout in progress. */
export function followRest() {
  const look = async () => {
    const workout = active.get();
    const until = workout?.rest?.until;
    if (until === shown) return;
    // A rest that ended by itself has just rung, and that message stays on the phone.
    const rang = shown !== undefined && shown <= Date.now() + 500;
    shown = until;
    if (!workout || !until) {
      if (!rang) stopRestAlarm();
      return;
    }
    if (until <= Date.now()) return;
    await askForRest().catch(() => false);
    // The answer can come after the rest was changed or stopped.
    if (shown === until) startRest(until, nextSet(workout) ?? '', settings.get().sound);
  };
  active.subscribe(look);
  look();
}
