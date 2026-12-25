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
import type { Nutrients, Settings } from '../core/types.ts';
import { makeBackup, makeCsv, readBackup, restoreBackup } from '../data/backup.ts';
import { changeSettings, settings, workouts } from '../data/store.ts';
import { refreshTarget } from '../data/target.ts';
import { chooseFile, type NewFile, saveFile } from '../native/files.ts';
import { isPhone } from '../native/phone.ts';
import { Icon, type IconName } from '../ui/Icon.tsx';
import { ask, openPage, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { NumberField, Screen, Segments } from '../ui/parts.tsx';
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
      title="Ținta calculată"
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
              toast('Ținta a fost calculată din nou.');
              close();
            }}
          >
            Folosește ținta
          </button>
        </div>
      }
    >
      {form}
    </Screen>
  );
}

const MACROS = [
  ['protein', 'Proteine'],
  ['carbs', 'Carbohidrați'],
  ['fat', 'Grăsimi'],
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
    <Sheet title="Ținta ta pe zi" close={close}>
      <NumberField
        label="Calorii"
        unit="kcal"
        whole
        value={value.kcal}
        onChange={(next) => setValue({ ...value, kcal: next })}
      />
      <div className="fields three">
        {MACROS.map(([key, label]) => (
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
        <p className="note small">Macronutrienții aleși dau {formatWhole(counted)} kcal.</p>
      )}
      {kcal > 0 && kcal < 1200 && (
        <p className="problem">Sub 1.200 kcal pe zi e bine să mănânci doar la sfatul unui medic.</p>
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
          Salvează
        </button>
      </div>
    </Sheet>
  );
}

function GoalSheet({ close }: { close: () => void }) {
  const { weeklyGoal } = settings.use();
  return (
    <Sheet title="Antrenamente pe săptămână" close={close}>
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

const THEMES: readonly (readonly [Settings['theme'], string])[] = [
  ['system', 'Ca telefonul'],
  ['light', 'Deschis'],
  ['dark', 'Închis'],
];
const UNITS = [
  ['kg', 'Kilograme'],
  ['lb', 'Livre'],
] as const;

/** Asks for a file and puts back what it holds. */
export async function restore() {
  try {
    const text = await chooseFile('application/json,.json');
    if (text === undefined) return;
    const backup = readBackup(text);
    const yes = await ask({
      title: 'Înlocuiești totul?',
      text: `Copia ${
        backup.savedAt ? `din ${formatDayYear(dayOf(new Date(backup.savedAt)))} ` : ''
      }are ${count(backup.data.workouts?.length ?? 0, 'antrenament', 'antrenamente')} și ${count(
        backup.data.diary?.length ?? 0,
        'aliment notat',
        'alimente notate',
      )}. Ce este acum în aplicație se șterge.`,
      yes: 'Înlocuiește',
      bad: true,
    });
    if (!yes) return;
    await restoreBackup(backup);
    toast('Datele din copie sunt înapoi.');
  } catch (error) {
    toast(error instanceof Error ? error.message : 'Fișierul nu a putut fi citit.');
  }
}

async function save(make: () => NewFile | Promise<NewFile>) {
  try {
    if (await saveFile(await make())) toast('Fișierul a fost salvat.');
  } catch {
    toast('Fișierul nu a putut fi salvat. Verifică dacă mai ai loc pe telefon.');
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
      if (!(await lookForUpdate())) toast('Ai cea mai nouă versiune.');
    } catch {
      toast('Nu am putut verifica. Ai nevoie de internet.');
    }
    setLooking(false);
  };
  if (found)
    return (
      <Line
        icon="download"
        title={`Instalează Kilo ${found}`}
        detail={busy ? 'Se descarcă și se instalează…' : 'Datele tale rămân pe loc'}
        onClick={installUpdate}
      />
    );
  return (
    <Line
      icon="sync_alt"
      title="Caută o versiune nouă"
      detail={looking ? 'Se caută…' : `Acum ai ${version}`}
      onClick={look}
    />
  );
}

function SettingsPage({ close }: { close: () => void }) {
  const now = settings.use();
  const { target, units } = now;
  const has = workouts.use().length > 0;
  return (
    <Screen title="Setări" back={close} className="settings">
      <h2 className="heading">Calorii</h2>
      <Line
        icon="restaurant"
        title="Ținta pe zi"
        detail={`${formatWhole(target.protein)} g proteine, ${formatWhole(target.carbs)} g carbohidrați, ${formatWhole(target.fat)} g grăsimi`}
        value={`${formatWhole(target.kcal)} kcal`}
        onClick={() => openSheet((shut) => <TargetSheet close={shut} />)}
      />
      <Line
        icon="monitoring"
        title="Calculează ținta"
        detail={
          now.targetByHand
            ? 'Acum e scrisă de tine'
            : now.profile
              ? 'Se reface singură după greutate'
              : 'După vârstă, înălțime, greutate și mișcare'
        }
        onClick={() => openPage((shut) => <ProfilePage close={shut} />, 'profile')}
      />
      {now.targetByHand && now.profile && (
        <Line
          icon="sync_alt"
          title="Revino la ținta calculată"
          onClick={() => {
            changeSettings({ targetByHand: false });
            refreshTarget();
          }}
        />
      )}
      <h2 className="heading">Antrenament</h2>
      <Line
        icon="timer"
        title="Pauza obișnuită"
        detail="Pentru exercițiile fără o pauză a lor"
        value={now.rest ? formatClock(now.rest) : 'Fără'}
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
          Sunet la sfârșitul pauzei
          <small>Telefonul vibrează oricum</small>
        </span>
        <span className="switch" />
      </button>
      <Line
        icon="fitness_center"
        title="Bara și discurile"
        value={`${formatNumber(toUnits(now.bar, units))} ${units}`}
        onClick={() => openSheet((shut) => <PlatesSheet close={shut} />)}
      />
      <Line
        icon="today"
        title="Antrenamente pe săptămână"
        value={String(now.weeklyGoal)}
        onClick={() => openSheet((shut) => <GoalSheet close={shut} />)}
      />
      <h2 className="heading">Greutăți în</h2>
      <Segments
        label="Unitatea de măsură"
        value={units}
        options={UNITS}
        onChange={(next) => changeSettings({ units: next })}
      />
      <h2 className="heading">Aspect</h2>
      <Segments
        label="Aspect"
        value={now.theme}
        options={THEMES}
        onChange={(theme) => changeSettings({ theme })}
      />
      <h2 className="heading">Datele tale</h2>
      <p className="note small">
        Totul stă doar pe acest telefon. Fă din când în când o copie și ține-o în alt loc.
      </p>
      <Line
        icon="download"
        title="Fă o copie"
        detail="Un fișier cu tot ce ai notat"
        onClick={() => save(makeBackup)}
      />
      <Line
        icon="upload"
        title="Pune la loc o copie"
        detail="Înlocuiește ce este acum în aplicație"
        onClick={restore}
      />
      {has && (
        <Line
          icon="format_list_bulleted"
          title="Antrenamentele ca tabel"
          detail="CSV, pentru Excel sau Google Sheets"
          onClick={() => save(makeCsv)}
        />
      )}
      <h2 className="heading">Despre</h2>
      {isPhone && <UpdateLine />}
      <div className="note small about">
        <p>Kilo {version}, program liber cu licența MIT.</p>
        <p>
          Imaginile exercițiilor: <a href="https://repdb.co">Exercise data by RepDB (repdb.co)</a>.
        </p>
        <p>
          Produsele ambalate: <a href="https://world.openfoodfacts.org">Open Food Facts</a>, sub
          licența Open Database License. Un cod scanat sau un nume căutat acolo ajunge la ei, nimic
          altceva.
        </p>
        <p>
          Versiunile noi: <a href="https://github.com/MaxSirbu/kilo/releases">GitHub</a>. Aplicația
          le caută singură și nu trimite nimic din ce ai notat.
        </p>
        <p>
          Desenul corpului:{' '}
          <a href="https://github.com/HichamELBSI/react-native-body-highlighter">
            react-native-body-highlighter
          </a>
          , licența MIT. Iconițele: Material Symbols, licența Apache 2.0.
        </p>
      </div>
    </Screen>
  );
}
