import { say, texts } from '../core/language.ts';
import type { Risk } from '../core/score.ts';
import { ADDITIVE_NAMES } from './additive-names.ts';

/**
 * What is known about the additives. The risks are chosen for this app from what the authorities
 * published; each one says why, so it can be judged by the person who reads it.
 */

export interface Additive {
  /** "e250" */
  id: string;
  number: string;
  name: string;
  /** What it does in the food, when it is known. */
  job?: string;
  risk: Risk;
  why?: string;
}

type Reason = 'banned' | 'nitrite' | 'sulfite' | 'phosphate' | 'limit' | 'children' | 'aspartame';

const REASONS: Record<Reason, { risk: Risk; ids: string }> = {
  banned: { risk: 'high', ids: 'e171' },
  nitrite: { risk: 'high', ids: 'e249 e250 e251 e252' },
  sulfite: { risk: 'high', ids: 'e220 e221 e222 e223 e224 e226 e227 e228' },
  phosphate: { risk: 'high', ids: 'e338 e339 e340 e341 e343 e450 e451 e452' },
  children: { risk: 'some', ids: 'e102 e104 e110 e122 e124 e129' },
  aspartame: { risk: 'some', ids: 'e951 e962' },
  limit: {
    risk: 'some',
    ids: 'e131 e133 e142 e150c e155 e210 e211 e212 e213 e407 e407a e432 e433 e434 e435 e436 e459 e473 e481 e482 e491 e492 e493 e494 e495 e621',
  },
};

const WHY: Record<Reason, string> = texts({
  banned: [
    'Not allowed in food in the European Union since 2022: EFSA could not rule out that it damages DNA.',
    'Interzis în alimente în Uniunea Europeană din 2022: EFSA nu a putut exclude că afectează ADN-ul.',
  ],
  nitrite: [
    'In meat it can form nitrosamines, which are linked to cancer. The European Union lowered the amount allowed from October 2025.',
    'În carne poate forma nitrozamine, legate de cancer. Uniunea Europeană a micșorat cantitatea permisă din octombrie 2025.',
  ],
  sulfite: [
    'In 2022 EFSA said that people who eat a lot of foods with sulfites may get more than is safe. It can also trigger reactions in people sensitive to sulfites.',
    'În 2022 EFSA a spus că cine mănâncă multe alimente cu sulfiți poate trece de cantitatea sigură. Poate da și reacții celor sensibili la sulfiți.',
  ],
  phosphate: [
    'In 2019 EFSA estimated that many children, and teenagers who eat a lot of foods with phosphates, get more than the safe daily amount.',
    'În 2019 EFSA a estimat că mulți copii, și adolescenții care mănâncă multe alimente cu fosfați, trec de cantitatea zilnică sigură.',
  ],
  children: [
    'In the European Union the label must warn that it may have an adverse effect on activity and attention in children.',
    'În Uniunea Europeană eticheta trebuie să avertizeze că poate avea efecte negative asupra activității și atenției copiilor.',
  ],
  aspartame: [
    'In 2023 the cancer agency of the WHO called aspartame possibly carcinogenic, on limited evidence. The safe daily amount stayed the same: 40 mg for each kilogram of body weight.',
    'În 2023 agenția pentru cancer a OMS a numit aspartamul posibil cancerigen, cu dovezi limitate. Cantitatea zilnică sigură a rămas aceeași: 40 mg pentru fiecare kilogram de greutate.',
  ],
  limit: [
    'By the estimates of EFSA, some people who eat a lot of foods with it, most often children, go over the safe daily amount.',
    'După estimările EFSA, unii dintre cei care mănâncă multe alimente cu el, cel mai des copiii, trec de cantitatea zilnică sigură.',
  ],
});

const JOBS: Record<string, string> = texts({
  colour: ['Color', 'Colorant'],
  preservative: ['Preservative', 'Conservant'],
  antioxidant: ['Antioxidant', 'Antioxidant'],
  emulsifier: ['Emulsifier', 'Emulsifiant'],
  stabiliser: ['Stabilizer', 'Stabilizator'],
  thickener: ['Thickener', 'Agent de îngroșare'],
  sweetener: ['Sweetener', 'Îndulcitor'],
  humectant: ['Keeps it moist', 'Păstrează umezeala'],
  sequestrant: ['Sequestrant', 'Agent de sechestrare'],
  carrier: ['Carrier', 'Suport'],
  coagulant: ['Coagulant', 'Coagulant'],
  'propellent-gas': ['Propellant gas', 'Gaz propulsor'],
  'flavour-enhancer': ['Flavor enhancer', 'Potențiator de aromă'],
});

const NAMES = new Map(
  ADDITIVE_NAMES.trim()
    .split('\n')
    .map((line) => {
      const [id = '', en = '', ro = '', job = ''] = line.split('|');
      return [id, { en, ro: ro || en, job }];
    }),
);

const REASON_OF = new Map(
  Object.entries(REASONS).flatMap(([reason, { ids }]) =>
    ids.split(' ').map((id) => [id, reason as Reason]),
  ),
);

/** "en:e322i" is a kind of E322. Tags without a number, like vitamins, are left out. */
export function additiveIds(tags: readonly string[]): string[] {
  const ids = tags.map((tag) => {
    const [, number, letter = ''] = /^en:(e\d+)([a-h]?)[ivx]*$/.exec(tag) ?? [];
    if (!number) return undefined;
    return NAMES.has(number + letter) ? number + letter : number;
  });
  return [...new Set(ids.filter((id) => id !== undefined))];
}

const ORDER: Risk[] = ['high', 'some', 'none'];

export const riskOf = (id: string): Risk => {
  const reason = REASON_OF.get(id);
  return reason ? REASONS[reason].risk : 'none';
};

export function additiveOf(id: string): Additive {
  const known = NAMES.get(id);
  const reason = REASON_OF.get(id);
  return {
    id,
    number: `E${id.slice(1)}`,
    name: known ? say(known.en, known.ro) : '',
    job: known && JOBS[known.job],
    risk: riskOf(id),
    why: reason && WHY[reason],
  };
}

/** The ones to look at first are on top. */
export const additivesOf = (ids: readonly string[]) =>
  ids.map(additiveOf).sort((a, b) => ORDER.indexOf(a.risk) - ORDER.indexOf(b.risk));
