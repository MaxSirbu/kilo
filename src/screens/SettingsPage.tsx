import { type ReactNode, useState } from 'react';
import { version } from '../../package.json';
import { dayOf } from '../core/dates.ts';
import { energyOf } from '../core/energy.ts';
import {
  count,
  formatClock,
  formatDayYear,
  formatNumber,
  formatWhole,
  toUnits,
} from '../core/format.ts';
import { say } from '../core/language.ts';
import type { Nutrients, Settings } from '../core/types.ts';
import { makeBackup, makeCsv, readBackup, restoreBackup } from '../data/backup.ts';
import { changeSettings, settings, workouts } from '../data/store.ts';
import { refreshTarget } from '../data/target.ts';
import { chooseFile, type NewFile, saveFile } from '../native/files.ts';
import { isPhone } from '../native/phone.ts';
import { Icon, type IconName } from '../ui/Icon.tsx';
import { ask, openPage, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { NumberField, Screen, Segments } from '../ui/parts.tsx';
import { macrosText } from './labels.ts';
import { useProfileForm } from './ProfileForm.tsx';
import { installing, installUpdate, lookForUpdate, newVersion } from './updates.ts';
import { PlatesSheet, RestSheet } from './WorkoutSheets.tsx';

export const openSettings = () => openPage((close) => <SettingsPage close={close} />, 'settings');

function Line({
  icon,
  title,
  value,
  detail,
  onClick,
}: {
  icon: IconName;
  title: string;
  value?: string;
  detail?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" className="row" onClick={onClick}>
      <Icon name={icon} />
      <span className="grow">
        {title}
        {detail && <small>{detail}</small>}
      </span>
      {value && <span className="end">{value}</span>}
    </button>
  );
}

function ProfilePage({ close }: { close: () => void }) {
  const { form, ready, save } = useProfileForm();
  return (
    <Screen
      title={say('Calculated target', 'Ținta calculată')}
      large={false}
      back={close}
      foot={
        <div className="page-foot">
          <button
            type="button"
            className="button wide"
            disabled={!ready}
            onClick={() => {
              save();
              toast(say('Your target was calculated again.', 'Ținta a fost calculată din nou.'));
              close();
            }}
          >
            {say('Use this target', 'Folosește ținta')}
          </button>
        </div>
      }
    >
      {form}
    </Screen>
  );
}

const MACROS = () =>
  [
    ['protein', say('Protein', 'Proteine')],
    ['carbs', say('Carbs', 'Carbohidrați')],
    ['fat', say('Fat', 'Grăsimi')],
  ] as const;

function TargetSheet({ close }: { close: () => void }) {
  const { target } = settings.use();
  const [value, setValue] = useState<Partial<Nutrients>>(target);
  const macros = {
    protein: value.protein ?? 0,
    carbs: value.carbs ?? 0,
    fat: value.fat ?? 0,
  };
  const counted = Math.round(energyOf(macros));
  const kcal = value.kcal ?? 0;
  return (
    <Sheet title={say('Your daily target', 'Ținta ta pe zi')} close={close}>
      <NumberField
        label={say('Calories', 'Calorii')}
        unit="kcal"
        whole
        value={value.kcal}
        onChange={(next) => setValue({ ...value, kcal: next })}
      />
      <div className="fields three">
        {MACROS().map(([key, label]) => (
          <NumberField
            key={key}
            label={label}
            unit="g"
            whole
            value={value[key]}
            onChange={(next) => setValue({ ...value, [key]: next })}
          />
        ))}
      </div>
      {kcal > 0 && Math.abs(counted - kcal) > kcal * 0.05 && (
        <p className="note small">
          {say(
            `These macros add up to ${formatWhole(counted)} kcal.`,
            `Macronutrienții aleși dau ${formatWhole(counted)} kcal.`,
          )}
        </p>
      )}
      {kcal > 0 && kcal < 1200 && (
        <p className="problem">
          {say(
            "Eat less than 1,200 kcal a day only on a doctor's advice.",
            'Sub 1.200 kcal pe zi e bine să mănânci doar la sfatul unui medic.',
          )}
        </p>
      )}
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          disabled={!kcal || kcal > 10_000}
          onClick={() => {
            changeSettings({ target: { kcal, ...macros }, targetByHand: true });
            close();
          }}
        >
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

function GoalSheet({ close }: { close: () => void }) {
  const { weeklyGoal } = settings.use();
  return (
    <Sheet title={say('Workouts per week', 'Antrenamente pe săptămână')} close={close}>
      <div className="chips wrap">
        {[1, 2, 3, 4, 5, 6, 7].map((times) => (
          <button
            key={times}
            type="button"
            className="chip"
            aria-pressed={times === weeklyGoal}
            onClick={() => {
              changeSettings({ weeklyGoal: times });
              close();
            }}
          >
            {times}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

const THEMES = (): readonly (readonly [Settings['theme'], string])[] => [
  ['system', say('Same as phone', 'Ca telefonul')],
  ['light', say('Light', 'Deschis')],
  ['dark', say('Dark', 'Închis')],
];
const UNITS = () =>
  [
    ['kg', say('Kilograms', 'Kilograme')],
    ['lb', say('Pounds', 'Livre')],
  ] as const;

// Each language is written in itself, so it is found by whoever does not know the other one.
const LANGUAGES = [
  ['en', 'English'],
  ['ro', 'Română'],
] as const;

/** Asks for a file and puts back what it holds. */
export async function restore() {
  try {
    const text = await chooseFile('application/json,.json');
    if (text === undefined) return;
    const backup = readBackup(text);
    const day = backup.savedAt && formatDayYear(dayOf(new Date(backup.savedAt)));
    const trained = count(
      backup.data.workouts?.length ?? 0,
      say('workout', 'antrenament'),
      say('workouts', 'antrenamente'),
    );
    const eaten = count(
      backup.data.diary?.length ?? 0,
      say('logged food', 'aliment notat'),
      say('logged foods', 'alimente notate'),
    );
    const yes = await ask({
      title: say('Replace everything?', 'Înlocuiești totul?'),
      text: say(
        `The backup ${day && `from ${day} `}has ${trained} and ${eaten}. What is in the app now will be deleted.`,
        `Copia ${day && `din ${day} `}are ${trained} și ${eaten}. Ce este acum în aplicație se șterge.`,
      ),
      yes: say('Replace', 'Înlocuiește'),
      bad: true,
    });
    if (!yes) return;
    await restoreBackup(backup);
    toast(say('The data from the backup is back.', 'Datele din copie sunt înapoi.'));
  } catch (error) {
    toast(
      error instanceof Error
        ? error.message
        : say('The file could not be read.', 'Fișierul nu a putut fi citit.'),
    );
  }
}

async function save(make: () => NewFile | Promise<NewFile>) {
  try {
    if (await saveFile(await make())) toast(say('File saved.', 'Fișierul a fost salvat.'));
  } catch {
    toast(
      say(
        'The file could not be saved. Check that the phone still has free space.',
        'Fișierul nu a putut fi salvat. Verifică dacă mai ai loc pe telefon.',
      ),
    );
  }
}

function UpdateLine() {
  const found = newVersion.use();
  const busy = installing.use();
  const [looking, setLooking] = useState(false);
  const look = async () => {
    if (looking) return;
    setLooking(true);
    try {
      if (!(await lookForUpdate()))
        toast(say('You have the newest version.', 'Ai cea mai nouă versiune.'));
    } catch {
      toast(
        say(
          'Could not check. You need an internet connection.',
          'Nu am putut verifica. Ai nevoie de internet.',
        ),
      );
    }
    setLooking(false);
  };
  if (found)
    return (
      <Line
        icon="download"
        title={say(`Install Kilo ${found}`, `Instalează Kilo ${found}`)}
        detail={
          busy
            ? say('Downloading and installing…', 'Se descarcă și se instalează…')
            : say('Your data stays where it is', 'Datele tale rămân pe loc')
        }
        onClick={installUpdate}
      />
    );
  return (
    <Line
      icon="sync_alt"
      title={say('Check for updates', 'Caută o versiune nouă')}
      detail={
        looking ? say('Checking…', 'Se caută…') : say(`You have ${version}`, `Acum ai ${version}`)
      }
      onClick={look}
    />
  );
}

function SettingsPage({ close }: { close: () => void }) {
  const now = settings.use();
  const { target, units } = now;
  const has = workouts.use().length > 0;
  return (
    <Screen title={say('Settings', 'Setări')} back={close} className="settings">
      <h2 className="heading">{say('Calories', 'Calorii')}</h2>
      <Line
        icon="restaurant"
        title={say('Daily target', 'Ținta pe zi')}
        detail={macrosText(target)}
        value={`${formatWhole(target.kcal)} kcal`}
        onClick={() => openSheet((shut) => <TargetSheet close={shut} />)}
      />
      <Line
        icon="monitoring"
        title={say('Calculate the target', 'Calculează ținta')}
        detail={
          now.targetByHand
            ? say('Now it is set by you', 'Acum e scrisă de tine')
            : now.profile
              ? say('Follows your weight automatically', 'Se reface singură după greutate')
              : say(
                  'From your age, height, weight and activity',
                  'După vârstă, înălțime, greutate și mișcare',
                )
        }
        onClick={() => openPage((shut) => <ProfilePage close={shut} />, 'profile')}
      />
      {now.targetByHand && now.profile && (
        <Line
          icon="sync_alt"
          title={say('Go back to the calculated target', 'Revino la ținta calculată')}
          onClick={() => {
            changeSettings({ targetByHand: false });
            refreshTarget();
          }}
        />
      )}
      <h2 className="heading">{say('Workout', 'Antrenament')}</h2>
      <Line
        icon="timer"
        title={say('Default rest', 'Pauza obișnuită')}
        detail={say(
          'For exercises without their own rest time',
          'Pentru exercițiile fără o pauză a lor',
        )}
        value={now.rest ? formatClock(now.rest) : say('None', 'Fără')}
        onClick={() =>
          openSheet((shut) => (
            <RestSheet close={shut} value={now.rest} save={(rest) => changeSettings({ rest })} />
          ))
        }
      />
      <button
        type="button"
        className="row"
        role="switch"
        aria-checked={now.sound}
        onClick={() => changeSettings({ sound: !now.sound })}
      >
        <Icon name="schedule" />
        <span className="grow">
          {say('Sound at the end of rest', 'Sunet la sfârșitul pauzei')}
          <small>{say('The phone vibrates anyway', 'Telefonul vibrează oricum')}</small>
        </span>
        <span className="switch" />
      </button>
      <Line
        icon="fitness_center"
        title={say('Bar and plates', 'Bara și discurile')}
        value={`${formatNumber(toUnits(now.bar, units))} ${units}`}
        onClick={() => openSheet((shut) => <PlatesSheet close={shut} />)}
      />
      <Line
        icon="today"
        title={say('Workouts per week', 'Antrenamente pe săptămână')}
        value={String(now.weeklyGoal)}
        onClick={() => openSheet((shut) => <GoalSheet close={shut} />)}
      />
      <h2 className="heading">{say('Language', 'Limba')}</h2>
      <Segments
        label={say('Language', 'Limba')}
        value={now.language}
        options={LANGUAGES}
        onChange={(language) => changeSettings({ language })}
      />
      <h2 className="heading">{say('Weights in', 'Greutăți în')}</h2>
      <Segments
        label={say('Unit', 'Unitatea de măsură')}
        value={units}
        options={UNITS()}
        onChange={(next) => changeSettings({ units: next })}
      />
      <h2 className="heading">{say('Appearance', 'Aspect')}</h2>
      <Segments
        label={say('Appearance', 'Aspect')}
        value={now.theme}
        options={THEMES()}
        onChange={(theme) => changeSettings({ theme })}
      />
      <h2 className="heading">{say('Your data', 'Datele tale')}</h2>
      <p className="note small">
        {say(
          'Everything is kept only on this phone. Make a backup now and then and keep it somewhere else.',
          'Totul stă doar pe acest telefon. Fă din când în când o copie și ține-o în alt loc.',
        )}
      </p>
      <Line
        icon="download"
        title={say('Make a backup', 'Fă o copie')}
        detail={say('One file with everything you logged', 'Un fișier cu tot ce ai notat')}
        onClick={() => save(makeBackup)}
      />
      <Line
        icon="upload"
        title={say('Restore a backup', 'Pune la loc o copie')}
        detail={say('Replaces what is in the app now', 'Înlocuiește ce este acum în aplicație')}
        onClick={restore}
      />
      {has && (
        <Line
          icon="format_list_bulleted"
          title={say('Workouts as a table', 'Antrenamentele ca tabel')}
          detail={say('CSV, for Excel or Google Sheets', 'CSV, pentru Excel sau Google Sheets')}
          onClick={() => save(makeCsv)}
        />
      )}
      <h2 className="heading">{say('About', 'Despre')}</h2>
      {isPhone && <UpdateLine />}
      <div className="note small about">
        <p>
          {say(
            `Kilo ${version}, free software under the MIT license.`,
            `Kilo ${version}, program liber cu licența MIT.`,
          )}
        </p>
        <p>
          {say('Exercise pictures:', 'Imaginile exercițiilor:')}{' '}
          <a href="https://repdb.co">Exercise data by RepDB (repdb.co)</a>.
        </p>
        <p>
          {say('Packaged products:', 'Produsele ambalate:')}{' '}
          <a href="https://world.openfoodfacts.org">Open Food Facts</a>
          {say(
            ', under the Open Database License. A barcode you scan or a name you search for there reaches them, nothing else.',
            ', sub licența Open Database License. Un cod scanat sau un nume căutat acolo ajunge la ei, nimic altceva.',
          )}
        </p>
        <p>
          {say('New versions:', 'Versiunile noi:')}{' '}
          <a href="https://github.com/MaxSirbu/kilo/releases">GitHub</a>
          {say(
            '. The app looks for them by itself and sends nothing of what you logged.',
            '. Aplicația le caută singură și nu trimite nimic din ce ai notat.',
          )}
        </p>
        <p>
          {say('Body drawing:', 'Desenul corpului:')}{' '}
          <a href="https://github.com/HichamELBSI/react-native-body-highlighter">
            react-native-body-highlighter
          </a>
          {say(
            ', MIT license. Icons: Material Symbols, Apache 2.0 license.',
            ', licența MIT. Iconițele: Material Symbols, licența Apache 2.0.',
          )}
        </p>
      </div>
    </Screen>
  );
}
