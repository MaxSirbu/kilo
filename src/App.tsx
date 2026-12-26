import { type ComponentType, useEffect, useState } from 'react';
import { say } from './core/language.ts';
import { followRest } from './data/rest.ts';
import { active, createStore, settings } from './data/store.ts';
import { matchBars, whenBackPressed } from './native/phone.ts';
import { ExercisesScreen } from './screens/ExercisesScreen.tsx';
import { HistoryScreen } from './screens/HistoryScreen.tsx';
import { ProgressScreen } from './screens/ProgressScreen.tsx';
import { TodayScreen } from './screens/TodayScreen.tsx';
import { TrainScreen } from './screens/TrainScreen.tsx';
import { followUpdates } from './screens/updates.ts';
import { WelcomePage } from './screens/WelcomePage.tsx';
import { MiniWorkout, openWorkout, RestWatcher } from './screens/WorkoutPage.tsx';
import { Icon, type IconName } from './ui/Icon.tsx';
import { goBack, Layers, Toasts, useCovered } from './ui/layers.tsx';

const TABS = (): [id: string, label: string, icon: IconName, page: ComponentType][] => [
  ['today', say('Today', 'Azi'), 'today', TodayScreen],
  ['train', say('Workout', 'Antrenament'), 'fitness_center', TrainScreen],
  ['history', say('History', 'Istoric'), 'history', HistoryScreen],
  ['exercises', say('Exercises', 'Exerciții'), 'format_list_bulleted', ExercisesScreen],
  ['progress', say('Progress', 'Progres'), 'monitoring', ProgressScreen],
];

export const tab = createStore('today');

const dark = window.matchMedia('(prefers-color-scheme: dark)');

/** The screen reader of the phone needs to know which language it reads. */
function useLanguage() {
  const { language } = settings.use();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}

function useTheme() {
  const { theme } = settings.use();
  useEffect(() => {
    const show = () => {
      const isDark = theme === 'dark' || (theme === 'system' && dark.matches);
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', isDark ? '#0e1013' : '#ffffff');
      matchBars(isDark);
    };
    show();
    dark.addEventListener('change', show);
    return () => dark.removeEventListener('change', show);
  }, [theme]);
}

export function App() {
  useTheme();
  useLanguage();
  const { welcomed } = settings.use();
  const now = tab.use();
  const covered = useCovered();
  // A visited tab stays as it was left, with its place in the list.
  const [visited, setVisited] = useState<string[]>([now]);
  if (!visited.includes(now)) setVisited([...visited, now]);

  useEffect(() => {
    followRest();
    followUpdates();
    // The phone can close the app between two sets. It opens again where it was.
    if (active.get()) openWorkout();
    whenBackPressed(() => {
      if (goBack()) return true;
      const first = TABS()[0]?.[0] ?? '';
      if (tab.get() === first) return false;
      tab.set(first);
      return true;
    });
  }, []);

  return (
    <>
      {welcomed ? (
        <div className="app" inert={covered}>
          <main className="tab-pages">
            {TABS().map(
              ([id, , , Page]) =>
                visited.includes(id) && (
                  <div key={id} hidden={id !== now}>
                    <Page />
                  </div>
                ),
            )}
          </main>
          <MiniWorkout />
          <nav className="tabs" aria-label={say('Main sections', 'Părțile aplicației')}>
            {TABS().map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                aria-current={id === now ? 'page' : undefined}
                onClick={() => tab.set(id)}
              >
                <Icon name={icon} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      ) : (
        <WelcomePage />
      )}
      <Layers />
      <Toasts />
      <RestWatcher />
    </>
  );
}
