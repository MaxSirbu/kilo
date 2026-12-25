import { useState } from 'react';
import { dayOf, daysBetween } from '../core/dates.ts';
import { copyItems } from '../core/editing.ts';
import { count } from '../core/format.ts';
import { newId } from '../core/id.ts';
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
  if (!template.usedAt) return 'Încă nefolosit';
  const days = daysBetween(dayOf(template.usedAt), now);
  if (days <= 0) return 'Azi';
  if (days === 1) return 'Ieri';
  return `Acum ${count(days, 'zi', 'zile')}`;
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
    <Screen title="Antrenament">
      <div className="pad">
        <button
          type="button"
          className="button wide"
          onClick={() => (running ? openWorkout() : beginWorkout())}
        >
          {running ? 'Continuă antrenamentul' : 'Începe un antrenament gol'}
        </button>
      </div>
      <h2 className="heading">
        Șabloane
        <span className="heading-actions">
          {list.length > 1 && (
            <IconButton
              icon="swap_vert"
              label="Schimbă ordinea șabloanelor"
              onClick={() =>
                openSheet((close) => (
                  <OrderSheet
                    close={close}
                    title="Ordinea șabloanelor"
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
          <IconButton icon="add" label="Șablon nou" onClick={() => editTemplate()} accent />
        </span>
      </h2>
      {list.length === 0 && (
        <Empty
          title="Niciun șablon"
          text="Un șablon ține exercițiile unui antrenament, ca să nu le alegi de fiecare dată."
        >
          <button type="button" className="button quiet" onClick={addSamples}>
            Adaugă patru exemple
          </button>
        </Empty>
      )}
      {folders.map((folder) => (
        <section key={folder} aria-label={folder || 'Șabloane'}>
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
                      'Fără exerciții'}
                  </span>
                  <small>{usedText(template, now)}</small>
                </button>
                <IconButton
                  icon="more_vert"
                  label={`Opțiuni pentru ${template.name}`}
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
    { icon: 'play_arrow', label: 'Începe antrenamentul', run: () => beginWorkout(template) },
    { icon: 'edit', label: 'Schimbă', run: () => editTemplate(template.id) },
    {
      icon: 'folder',
      label: template.folder ? 'Mută în alt dosar' : 'Pune într-un dosar',
      run: () => openSheet((close) => <FolderSheet close={close} template={template} />),
    },
    {
      icon: 'content_copy',
      label: 'Fă o copie',
      run: () => {
        templates.put({
          ...template,
          id: newId(),
          name: `${template.name} (copie)`,
          usedAt: undefined,
          order: template.order + 0.5,
          items: copyItems(template.items),
        });
      },
    },
    {
      icon: 'delete',
      label: 'Șterge',
      bad: true,
      run: () => {
        templates.remove(template.id);
        toast('Șablonul a fost șters.', {
          label: 'Anulează',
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
    <Sheet title="Dosar" close={close}>
      <TextField label="Numele dosarului" value={name} onChange={setName} />
      <div className="chips wrap">
        <button type="button" className="chip" onClick={() => save('')}>
          Fără dosar
        </button>
        {known.map((folder) => (
          <button key={folder} type="button" className="chip" onClick={() => save(folder)}>
            {folder}
          </button>
        ))}
      </div>
      <div className="sheet-foot">
        <button type="button" className="button" onClick={() => save(name)}>
          Salvează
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
          Schimbă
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
          Începe antrenamentul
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
    name: 'Șablon nou',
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
      title={id ? 'Schimbă șablonul' : 'Șablon nou'}
      back={close}
      large={false}
      className="workout"
      actions={
        <button type="button" className="text-button" onClick={close}>
          Gata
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
                title="Numele șablonului"
                label="Nume"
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
          title="Alege exercițiile"
          text="Poți scrie și greutățile de la care pornești. Schimbările se salvează singure."
        />
      )}
      <WorkoutEditor
        items={template.items}
        update={(change) => save({ items: change(templates.find(draft.id)?.items ?? []) })}
      />
    </Screen>
  );
}
