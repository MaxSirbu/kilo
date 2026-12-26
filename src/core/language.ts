/**
 * The app speaks English and, when it is chosen in the settings, Romanian. Every text is written
 * with both forms side by side: say('Save', 'Salvează').
 */

export type Language = 'en' | 'ro';
export type Pair = readonly [en: string, ro: string];

let language: Language = 'en';

export const languageNow = () => language;

/** Called by the settings, before anything on the screen is drawn again. */
export function setLanguage(next: Language) {
  language = next;
}

/** Texts are asked for while drawing. One kept from the start would stay in the old language. */
export const say = (en: string, ro: string) => (language === 'ro' ? ro : en);

const pick = ([en, ro]: Pair) => say(en, ro);

/** A list of names that always answers in the language of the moment. */
export function texts<T extends PropertyKey>(pairs: Record<T, Pair>): Record<T, string> {
  const list = {} as Record<T, string>;
  for (const key of Object.keys(pairs) as T[]) {
    Object.defineProperty(list, key, { enumerable: true, get: () => pick(pairs[key]) });
  }
  return list;
}
