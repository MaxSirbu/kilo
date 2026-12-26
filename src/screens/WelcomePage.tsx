import { say } from '../core/language.ts';
import { addSamples } from '../data/samples.ts';
import { changeSettings, templates } from '../data/store.ts';
import { Screen } from '../ui/parts.tsx';
import { useProfileForm } from './ProfileForm.tsx';
import { restore } from './SettingsPage.tsx';

/** The first start: a few questions for the daily target, which can be left for later. */
export function WelcomePage() {
  const { form, ready, save } = useProfileForm();
  const enter = () => {
    if (templates.get().length === 0) addSamples();
    changeSettings({ welcomed: true });
  };
  return (
    <Screen
      title={say('Welcome to Kilo', 'Bun venit în Kilo')}
      className="welcome"
      foot={
        <div className="page-foot two">
          <button type="button" className="button plain" onClick={enter}>
            {say('Later', 'Mai târziu')}
          </button>
          <button
            type="button"
            className="button"
            disabled={!ready}
            onClick={() => {
              save();
              enter();
            }}
          >
            {say('Start', 'Începe')}
          </button>
        </div>
      }
    >
      <p className="note">
        {say(
          'Answer a few questions to get your calorie target. Everything stays on your phone.',
          'Răspunde la câteva întrebări și îți calculez ținta de calorii. Totul rămâne pe telefonul tău.',
        )}
      </p>
      <button type="button" className="text-button" onClick={restore}>
        {say('I already have a Kilo backup', 'Am deja o copie Kilo')}
      </button>
      {form}
    </Screen>
  );
}
