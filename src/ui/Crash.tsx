import { Component, type ReactNode } from 'react';
import { say } from '../core/language.ts';
import { makeBackup } from '../data/backup.ts';
import { saveFile } from '../native/files.ts';

/** Shown when a page breaks. What was written is still on the phone, so it can be taken out. */
export class Crash extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  override render() {
    if (!this.state.broken) return this.props.children;
    const save = async () => saveFile(await makeBackup());
    return (
      <main className="crash">
        <h1>{say('Something went wrong', 'Ceva nu a mers')}</h1>
        <p>
          {say(
            'Your data is still on the phone. Open the app again.',
            'Datele tale sunt în continuare pe telefon. Deschide din nou aplicația.',
          )}
        </p>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          {say('Open again', 'Deschide din nou')}
        </button>
        <p>
          {say(
            'If it happens again, make a backup before anything else.',
            'Dacă se repetă, fă o copie a datelor înainte de orice altceva.',
          )}
        </p>
        <button type="button" className="button plain" onClick={save}>
          {say('Make a backup', 'Fă o copie')}
        </button>
      </main>
    );
  }
}
