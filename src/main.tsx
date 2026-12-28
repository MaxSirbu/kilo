import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { say } from './core/language.ts';
import { whenWritingFails } from './data/db.ts';
import { load } from './data/store.ts';
import './styles/base.css';
import './styles/ui.css';
import './styles/train.css';
import './styles/food.css';
import './styles/product.css';
import './styles/progress.css';
import { Crash } from './ui/Crash.tsx';
import { toast } from './ui/layers.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('The page has no root');

whenWritingFails(() =>
  toast(
    say(
      'Could not save. Check that the phone still has free space.',
      'Nu am putut salva. Verifică dacă telefonul mai are spațiu liber.',
    ),
  ),
);

async function begin() {
  await load();
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('demo')) {
    const { fillDemo } = await import('./dev/demo.ts');
    await fillDemo();
    window.history.replaceState(null, '', '/');
  }
}

begin().then(
  () => {
    createRoot(root).render(
      <StrictMode>
        <Crash>
          <App />
        </Crash>
      </StrictMode>,
    );
  },
  () => {
    root.textContent = say(
      'Your data could not be read. Close the app, restart the phone and try again.',
      'Datele nu au putut fi citite. Închide aplicația, repornește telefonul și încearcă din nou.',
    );
  },
);
