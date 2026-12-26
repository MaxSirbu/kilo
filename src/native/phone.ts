import { App } from '@capacitor/app';
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { type Language, languageNow } from '../core/language.ts';

/** What the phone does and a browser cannot. In a browser these calls do nothing. */

export const isPhone = Capacitor.isNativePlatform();

const quietly = (work: Promise<unknown>) => {
  work.catch(() => {});
};

export const tapLight = () => isPhone && quietly(Haptics.impact({ style: ImpactStyle.Light }));
export const tapFirm = () => isPhone && quietly(Haptics.impact({ style: ImpactStyle.Medium }));
export const tapWrong = () =>
  isPhone && quietly(Haptics.notification({ type: NotificationType.Warning }));

export function matchBars(dark: boolean) {
  if (!isPhone) return;
  // "Dark" is the style for dark pages: the clock and the battery become white.
  quietly(SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }));
}

export function whenBackPressed(back: () => boolean) {
  if (!isPhone) return;
  quietly(
    App.addListener('backButton', () => {
      if (!back()) quietly(App.minimizeApp());
    }),
  );
}

/** The timer of the rest, in android/app/src/main/java/.../RestPlugin.java. */
interface RestPlugin {
  allowed(): Promise<{ allowed: boolean }>;
  ask(): Promise<{ allowed: boolean }>;
  start(options: {
    until: number;
    next: string;
    sound: boolean;
    language: Language;
  }): Promise<void>;
  stop(): Promise<void>;
}

const Rest = registerPlugin<RestPlugin>('Rest');

/** Asked at the first rest, when it is clear what the permission is for. */
export async function askForRest(): Promise<boolean> {
  if (!isPhone) return true;
  const { allowed } = await Rest.allowed();
  return allowed || (await Rest.ask()).allowed;
}

/** Shows the countdown in the notifications and rings at the end, with the screen off too. */
export function startRest(until: number, next: string, sound: boolean) {
  if (isPhone) quietly(Rest.start({ until, next, sound, language: languageNow() }));
}

export function stopRestAlarm() {
  if (isPhone) quietly(Rest.stop());
}
