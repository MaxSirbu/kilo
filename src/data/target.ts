import { proposeTarget } from '../core/energy.ts';
import type { Nutrients, Profile } from '../core/types.ts';
import { changeSettings, measurements, settings } from './store.ts';

export const latestWeight = () =>
  measurements.get().findLast((entry) => entry.kind === 'weight')?.value;

const ADULT = 18;

/** The daily target for a profile. Whoever is still growing is never told to eat less. */
export function targetFor(profile: Profile, kg: number, now = Date.now()): Nutrients {
  const year = new Date(now).getFullYear();
  const young = year - profile.birthYear < ADULT;
  return proposeTarget(
    young && profile.goal === 'lose' ? { ...profile, goal: 'keep' } : profile,
    kg,
    year,
  );
}

/** Counts the target again after a new weight or profile, unless the person wrote their own. */
export function refreshTarget() {
  const { profile, targetByHand } = settings.get();
  const kg = latestWeight();
  if (profile && kg && !targetByHand) changeSettings({ target: targetFor(profile, kg) });
}
