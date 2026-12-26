import {
  createContext,
  type PointerEvent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { say } from '../core/language.ts';
import { createStore } from '../data/store.ts';
import { Icon, IconButton, type IconName } from './Icon.tsx';

/**
 * Everything that opens over the tabs: pages, sheets, questions and short messages. They are opened
 * by calling a function, and the back button of the phone closes the newest one.
 */

type Close = () => void;
type Kind = 'page' | 'rise' | 'over';

interface Layer {
  id: number;
  kind: Kind;
  key?: string;
  node: ReactNode;
  leaving: boolean;
  whenClosed?: () => void;
}

const layers = createStore<readonly Layer[]>([]);
let lastId = 0;

const LEAVE = 240;

function closeLayer(id: number) {
  const layer = layers.get().find((one) => one.id === id);
  if (!layer || layer.leaving) return;
  layers.set(layers.get().map((one) => (one.id === id ? { ...one, leaving: true } : one)));
  layer.whenClosed?.();
  setTimeout(() => layers.set(layers.get().filter((one) => one.id !== id)), LEAVE);
}

function open(
  kind: Kind,
  draw: (close: Close) => ReactNode,
  options: Pick<Layer, 'key' | 'whenClosed'> = {},
): Close {
  const same = options.key && layers.get().find((one) => one.key === options.key && !one.leaving);
  if (same) return () => closeLayer(same.id);
  const id = ++lastId;
  const close = () => closeLayer(id);
  layers.set([...layers.get(), { id, kind, node: draw(close), leaving: false, ...options }]);
  return close;
}

/** A page that slides in from the right. */
export const openPage = (draw: (close: Close) => ReactNode, key?: string) =>
  open('page', draw, { key });

/** A page that comes up from below, like the workout in progress. */
export const openRise = (draw: (close: Close) => ReactNode, key?: string) =>
  open('rise', draw, { key });

export const openSheet = (draw: (close: Close) => ReactNode, whenClosed?: () => void) =>
  open('over', draw, { whenClosed });

/** Closes the newest layer. Returns false when there is none. */
export function goBack(): boolean {
  const newest = layers.get().findLast((one) => !one.leaving);
  if (newest) closeLayer(newest.id);
  return newest !== undefined;
}

export const closeAll = () => {
  for (const layer of layers.get()) closeLayer(layer.id);
};

const Leaving = createContext(false);

export function Layers() {
  const list = layers.use();
  const topPage = list.findLast((one) => one.kind !== 'over' && !one.leaving);
  return list.map((layer) => (
    <Leaving.Provider key={layer.id} value={layer.leaving}>
      {layer.kind === 'over' ? (
        layer.node
      ) : (
        <div
          className={`layer ${layer.kind}${layer.leaving ? ' leaving' : ''}`}
          inert={layer !== topPage}
        >
          {layer.node}
        </div>
      )}
    </Leaving.Provider>
  ));
}

/** True while a page covers the tabs, so they cannot be reached with the keyboard. */
export const useCovered = () =>
  layers.use().some((layer) => layer.kind !== 'over' && !layer.leaving);

function useDialog(close: Close) {
  const dialog = useRef<HTMLDialogElement>(null);
  const leaving = useContext(Leaving);
  useEffect(() => {
    dialog.current?.showModal();
    // React gives focus before the dialog is shown, when nothing in it can have it yet.
    dialog.current?.querySelector<HTMLElement>('[data-focus]')?.focus();
  }, []);
  return {
    leaving,
    props: {
      ref: dialog,
      onCancel: (event: { preventDefault(): void }) => {
        event.preventDefault();
        close();
      },
      onClick: (event: { target: unknown }) => {
        if (event.target === dialog.current) close();
      },
    },
  };
}

export function Sheet({
  title,
  close,
  children,
  tall,
  action,
}: {
  title: string;
  close: Close;
  children: ReactNode;
  tall?: boolean;
  action?: ReactNode;
}) {
  const { leaving, props } = useDialog(close);
  const [held, setHeld] = useState(false);
  const drag = useRef({ from: 0, at: 0, time: 0, speed: 0 });

  const down = (event: PointerEvent<HTMLElement>) => {
    if ((event.target as Element).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { from: event.clientY, at: event.clientY, time: event.timeStamp, speed: 0 };
    setHeld(true);
  };
  const move = (event: PointerEvent) => {
    if (!held) return;
    const now = drag.current;
    const passed = Math.max(1, event.timeStamp - now.time);
    now.speed = (event.clientY - now.at) / passed;
    now.at = event.clientY;
    now.time = event.timeStamp;
    const moved = now.at - now.from;
    // Pulling up gives way only a little, because there is nothing above.
    const shown = moved > 0 ? moved : -Math.sqrt(-moved);
    props.ref.current?.style.setProperty('--drag', `${shown}px`);
  };
  const up = () => {
    if (!held) return;
    setHeld(false);
    const { at, from, speed } = drag.current;
    const height = props.ref.current?.offsetHeight ?? 1;
    if (speed > 0.5 || at - from > height * 0.35) close();
    else props.ref.current?.style.setProperty('--drag', '0px');
  };

  return (
    <dialog
      {...props}
      className={`sheet${tall ? ' tall' : ''}${held ? ' held' : ''}${leaving ? ' leaving' : ''}`}
      aria-label={title}
    >
      <div
        className="sheet-head"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div>
          <h2 className="clip">{title}</h2>
          {action}
          <IconButton icon="close" label={say('Close', 'Închide')} onClick={close} />
        </div>
      </div>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}

export interface MenuItem {
  icon: IconName;
  label: string;
  bad?: boolean;
  run: () => void;
}

export function openMenu(title: string, items: (MenuItem | false | undefined)[]) {
  openSheet((close) => (
    <Sheet title={title} close={close}>
      {items
        .filter((item) => item !== false && item !== undefined)
        .map((item) => (
          <button
            key={item.label}
            type="button"
            className={item.bad ? 'menu-item bad' : 'menu-item'}
            onClick={() => {
              close();
              item.run();
            }}
          >
            <Icon name={item.icon} />
            {item.label}
          </button>
        ))}
    </Sheet>
  ));
}

interface Question {
  title: string;
  text: string;
  yes: string;
  no?: string;
  bad?: boolean;
}

function QuestionBox({
  question,
  close,
  answer,
}: {
  question: Question;
  close: Close;
  answer: Close;
}) {
  const { leaving, props } = useDialog(close);
  return (
    <dialog {...props} className={leaving ? 'question leaving' : 'question'}>
      <h2>{question.title}</h2>
      <p>{question.text}</p>
      <div className="answers">
        <button type="button" className="button plain" onClick={close}>
          {question.no ?? say('Cancel', 'Renunță')}
        </button>
        <button type="button" className={question.bad ? 'button bad' : 'button'} onClick={answer}>
          {question.yes}
        </button>
      </div>
    </dialog>
  );
}

export function ask(question: Question): Promise<boolean> {
  return new Promise((resolve) => {
    let said = false;
    openSheet(
      (close) => (
        <QuestionBox
          question={question}
          close={close}
          answer={() => {
            said = true;
            close();
          }}
        />
      ),
      () => resolve(said),
    );
  });
}

interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
  leaving?: boolean;
}

const toasts = createStore<Toast | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | undefined;

function hideToast() {
  clearTimeout(toastTimer);
  const now = toasts.get();
  if (!now) return;
  toasts.set({ ...now, leaving: true });
  toastTimer = setTimeout(() => toasts.set(null), 200);
}

export function toast(text: string, action?: Toast['action']) {
  clearTimeout(toastTimer);
  toasts.set({ id: ++lastId, text, action });
  toastTimer = setTimeout(hideToast, action ? 6000 : 3500);
}

export function Toasts() {
  const now = toasts.use();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The browser keeps popovers above sheets, but only those opened later.
    box.current?.showPopover?.();
  }, [now?.id]);
  return (
    <div role="status">
      {now && (
        <div
          key={now.id}
          ref={box}
          popover="manual"
          className={now.leaving ? 'toast leaving' : 'toast'}
        >
          <span className="grow">{now.text}</span>
          {now.action && (
            <button
              type="button"
              onClick={() => {
                now.action?.run();
                hideToast();
              }}
            >
              {now.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
