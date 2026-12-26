import { useState } from 'react';
import { dayOf, daysBetween } from '../core/dates.ts';
import { copyItems } from '../core/editing.ts';
import { count } from '../core/format.ts';
import { newId } from '../core/id.ts';
import { say } from '../core/language.ts';
import type { Template } from '../core/types.ts';
import { exerciseOf } from '../data/library.ts';
import { addSamples } from '../data/samples.ts';
import { active, exercises, templates } from '../data/store.ts';
import { Thumb } from '../ui/Figure.tsx';
import { Icon, IconButton } from '../ui/Icon.tsx';
import { openMenu, openPage, openSheet, Sheet, toast } from '../ui/layers.tsx';
import { Empty, Screen, TextField, today } from '../ui/parts.tsx';
import { WorkoutEditor } from './WorkoutEditor.tsx';
import { beginWorkout, openWorkout } from './WorkoutPage.tsx';
import { NoteSheet, OrderSheet } from './WorkoutSheets.tsx';

function usedText(template: Template, now: string): string {
  if (!template.usedAt) return say('Not used yet', 'Încă nefolosit');
  const days = daysBetween(dayOf(template.usedAt), now);
  if (days <= 0) return say('Today', 'Azi');
  if (days === 1) return say('Yesterday', 'Ieri');
  const time = count(days, say('day', 'zi'), say('days', 'zile'));
  return say(`${time} ago`, `Acum ${time}`);
}

export function TrainScreen() {
  const list = templates.use();
  const running = active.use();
  const now = today.use();
  exercises.use();
  const folders = [...new Set(list.map((template) => template.folder ?? ''))].sort((a, b) =>
    a === '' ? -1 : b === '' ? 1 : a.localeCompare(b, 'ro'),
  );

  return (
    <Screen title={say('Workout', 'Antrenament')}>
      <div className="pad">
        <button
          type="button"
          className="button wide"
          onClick={() => (running ? openWorkout() : beginWorkout())}
        >
          {running
            ? say('Resume workout', 'Continuă antrenamentul')
            : say('Start an empty workout', 'Începe un antrenament gol')}
        </button>
      </div>
      <h2 className="heading">
        {say('Templates', 'Șabloane')}
        <span className="heading-actions">
          {list.length > 1 && (
            <IconButton
              icon="swap_vert"
              label={say('Reorder templates', 'Schimbă ordinea șabloanelor')}
              onClick={() =>
                openSheet((close) => (
                  <OrderSheet
                    close={close}
                    title={say('Order of templates', 'Ordinea șabloanelor')}
                    rows={list.map(({ id, name }) => ({ id, name }))}
                    save={(ids) =>
                      templates.put(
                        ...ids.flatMap((id, order) => {
                          const template = templates.find(id);
                          return template ? [{ ...template, order }] : [];
                        }),
                      )
                    }
                  />
                ))
              }
            />
          )}
          <IconButton
            icon="add"
            label={say('New template', 'Șablon nou')}
            onClick={() => editTemplate()}
            accent
          />
        </span>
      </h2>
      {list.length === 0 && (
        <Empty
          title={say('No templates', 'Niciun șablon')}
          text={say(
            'A template keeps the exercises of a workout, so you do not have to pick them every time.',
            'Un șablon ține exercițiile unui antrenament, ca să nu le alegi de fiecare dată.',
          )}
        >
          <button type="button" className="button quiet" onClick={addSamples}>
            {say('Add four examples', 'Adaugă patru exemple')}
          </button>
        </Empty>
      )}
      {folders.map((folder) => (
        <section key={folder} aria-label={folder || say('Templates', 'Șabloane')}>
          {folder && (
            <h3 className="folder">
              <Icon name="folder" size={20} />
              {folder}
            </h3>
          )}
          {list
            .filter((template) => (template.folder ?? '') === folder)
            .map((template) => (
              <article key={template.id} className="card template">
                <button type="button" onClick={() => previewTemplate(template)}>
                  <b>{template.name}</b>
                  <span className="template-list">
                    {template.items.map((item) => exerciseOf(item.exerciseId).name).join(', ') ||
                      say('No exercises', 'Fără exerciții')}
                  </span>
                  <small>{usedText(template, now)}</small>
                </button>
                <IconButton
                  icon="more_vert"
                  label={say(`Options for ${template.name}`, `Opțiuni pentru ${template.name}`)}
                  onClick={() => templateMenu(template)}
                />
              </article>
            ))}
        </section>
      ))}
    </Screen>
  );
}

function templateMenu(template: Template) {
  openMenu(template.name, [
    {
      icon: 'play_arrow',
      label: say('Start workout', 'Începe antrenamentul'),
      run: () => beginWorkout(template),
    },
    { icon: 'edit', label: say('Edit', 'Schimbă'), run: () => editTemplate(template.id) },
    {
      icon: 'folder',
      label: template.folder
        ? say('Move to another folder', 'Mută în alt dosar')
        : say('Put in a folder', 'Pune într-un dosar'),
      run: () => openSheet((close) => <FolderSheet close={close} template={template} />),
    },
    {
      icon: 'content_copy',
      label: say('Duplicate', 'Fă o copie'),
      run: () => {
        templates.put({
          ...template,
          id: newId(),
          name: `${template.name} (${say('copy', 'copie')})`,
          usedAt: undefined,
          order: template.order + 0.5,
          items: copyItems(template.items),
        });
      },
    },
    {
      icon: 'delete',
      label: say('Delete', 'Șterge'),
      bad: true,
      run: () => {
        templates.remove(template.id);
        toast(say('Template deleted.', 'Șablonul a fost șters.'), {
          label: say('Undo', 'Anulează'),
          run: () => templates.put(template),
        });
      },
    },
  ]);
}

function FolderSheet({ template, close }: { template: Template; close: () => void }) {
  const known = [...new Set(templates.get().flatMap((one) => one.folder ?? []))];
  const [name, setName] = useState(template.folder ?? '');
  const save = (folder: string) => {
    templates.put({ ...template, folder: folder.trim() || undefined });
    close();
  };
  return (
    <Sheet title={say('Folder', 'Dosar')} close={close}>
      <TextField label={say('Folder name', 'Numele dosarului')} value={name} onChange={setName} />
      <div className="chips wrap">
        <button type="button" className="chip" onClick={() => save('')}>
          {say('No folder', 'Fără dosar')}
        </button>
        {known.map((folder) => (
          <button key={folder} type="button" className="chip" onClick={() => save(folder)}>
            {folder}
          </button>
        ))}
      </div>
      <div className="sheet-foot">
        <button type="button" className="button" onClick={() => save(name)}>
          {say('Save', 'Salvează')}
        </button>
      </div>
    </Sheet>
  );
}

function previewTemplate(template: Template) {
  openSheet((close) => (
    <Sheet
      title={template.name}
      close={close}
      action={
        <button
          type="button"
          className="text-button"
          onClick={() => {
            close();
            editTemplate(template.id);
          }}
        >
          {say('Edit', 'Schimbă')}
        </button>
      }
    >
      <ul>
        {template.items.map((item) => {
          const exercise = exerciseOf(item.exerciseId);
          return (
            <li key={item.id} className="row exercise">
              <Thumb exercise={exercise} />
              <span className="grow">
                {item.sets.length} × {exercise.name}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="sheet-foot">
        <button
          type="button"
          className="button"
          onClick={() => {
            close();
            beginWorkout(template);
          }}
        >
          {say('Start workout', 'Începe antrenamentul')}
        </button>
      </div>
    </Sheet>
  ));
}

/** Without an id it begins a new template, which is kept from the first exercise on. */
export function editTemplate(id?: string) {
  openPage((close) => <TemplatePage id={id} close={close} />, 'template');
}

function TemplatePage({ id, close }: { id?: string; close: () => void }) {
  const [draft] = useState<Template>(() => ({
    id: id ?? newId(),
    name: say('New template', 'Șablon nou'),
    order: Math.max(0, ...templates.get().map((template) => template.order)) + 1,
    items: [],
  }));
  const [name, setName] = useState('');
  const saved = templates.use().find((one) => one.id === draft.id);
  const template = saved ?? { ...draft, name: name || draft.name };
  const save = (change: Partial<Template>) =>
    templates.put({ ...(templates.find(draft.id) ?? template), ...change });

  return (
    <Screen
      title={id ? say('Edit template', 'Schimbă șablonul') : say('New template', 'Șablon nou')}
      back={close}
      large={false}
      className="workout"
      actions={
        <button type="button" className="text-button" onClick={close}>
          {say('Done', 'Gata')}
        </button>
      }
    >
      <div className="workout-head">
        <button
          type="button"
          className="workout-name"
          onClick={() =>
            openSheet((shut) => (
              <NoteSheet
                close={shut}
                title={say('Template name', 'Numele șablonului')}
                label={say('Name', 'Nume')}
                lines={false}
                value={saved || name ? template.name : ''}
                save={(text) => {
                  const clean = text.trim().slice(0, 80);
                  if (!clean) return;
                  setName(clean);
                  if (templates.find(draft.id)) save({ name: clean });
                }}
              />
            ))
          }
        >
          <span className="clip">{template.name}</span>
          <Icon name="edit" size={20} />
        </button>
      </div>
      {template.items.length === 0 && (
        <Empty
          title={say('Choose the exercises', 'Alege exercițiile')}
          text={say(
            'You can also enter your starting weights. Changes are saved automatically.',
            'Poți scrie și greutățile de la care pornești. Schimbările se salvează singure.',
          )}
        />
      )}
      <WorkoutEditor
        items={template.items}
        update={(change) => save({ items: change(templates.find(draft.id)?.items ?? []) })}
      />
    </Screen>
  );
}
