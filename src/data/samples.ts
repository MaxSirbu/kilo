import { newItem } from '../core/editing.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import type { Template } from '../core/types.ts';
import { templates } from './store.ts';

/** Plans to begin with. The weights stay empty: they are filled in at the first workout. */
const samples = (): [
  name: string,
  exercises: [id: string, sets: number, reps: number, rest: number][],
][] => [
  [
    'Push',
    [
      ['bench-press-barbell', 3, 8, 150],
      ['overhead-press-dumbbell', 3, 10, 120],
      ['incline-bench-press-dumbbell', 3, 10, 120],
      ['lateral-raise-dumbbell', 3, 15, 60],
      ['tricep-pushdown-cable', 3, 12, 60],
    ],
  ],
  [
    'Pull',
    [
      ['deadlift-barbell', 3, 5, 180],
      ['lat-pulldown-cable', 3, 10, 120],
      ['seated-row-cable', 3, 10, 120],
      ['face-pull-cable', 3, 15, 60],
      ['bicep-curl-dumbbell', 3, 12, 60],
    ],
  ],
  [
    say('Legs', 'Picioare'),
    [
      ['squat-barbell', 3, 6, 180],
      ['romanian-deadlift-barbell', 3, 8, 150],
      ['leg-press-machine', 3, 12, 120],
      ['lying-leg-curl-machine', 3, 12, 90],
      ['standing-calf-raise-machine', 4, 15, 60],
    ],
  ],
  [
    say('Full body', 'Tot corpul'),
    [
      ['squat-barbell', 3, 8, 150],
      ['bench-press-barbell', 3, 8, 150],
      ['bent-over-row-barbell', 3, 8, 120],
      ['overhead-press-dumbbell', 2, 10, 90],
      ['plank', 3, 45, 60],
    ],
  ],
];

export function addSamples() {
  const first = Math.max(0, ...templates.get().map((template) => template.order)) + 1;
  const list: Template[] = samples().map(([name, exercises], at) => ({
    id: newId(),
    name,
    folder: say('Examples', 'Exemple'),
    order: first + at,
    items: exercises.map(([id, sets, amount, rest]) => {
      const item = newItem(id, [], rest);
      const [set] = item.sets;
      const written = id === 'plank' ? { sec: amount } : { reps: amount };
      return {
        ...item,
        sets: Array.from({ length: sets }, () => ({
          ...set,
          kind: 'normal' as const,
          ...written,
          id: newId(),
        })),
      };
    }),
  }));
  templates.put(...list);
}
