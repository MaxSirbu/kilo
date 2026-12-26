import { type ReactNode, type UIEvent, useEffect, useId, useState } from 'react';
import { dayOf } from '../core/dates.ts';
import { formatForField, readNumber } from '../core/format.ts';
import { say } from '../core/language.ts';
import { createStore } from '../data/store.ts';
import { Icon, IconButton, type IconName } from './Icon.tsx';

/** A page: its bar stays on top and the title moves into it when the page is scrolled. */
export function Screen({
  title,
  back,
  backIcon = 'arrow_back',
  actions,
  children,
  className = '',
  foot,
  head,
  large = true,
  barTitle,
}: {
  title: string;
  back?: () => void;
  backIcon?: IconName;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Stays at the bottom. */
  foot?: ReactNode;
  /** Stays under the bar. */
  head?: ReactNode;
  /** False shows the title only in the bar. */
  large?: boolean;
  /** Something else than the title in the bar, like a clock. */
  barTitle?: ReactNode;
}) {
  const [moved, setMoved] = useState(false);
  // On a tab the bar lies over the title, and gets a background when the title goes under it.
  const bare = large && !back && !head;
  const scroll = (event: UIEvent<HTMLElement>) => {
    const next = event.currentTarget.scrollTop > (large ? 36 : 2);
    if (next !== moved) setMoved(next);
  };
  return (
    <section className={`screen ${className}${bare ? ' bare' : ''}`}>
      <header className={moved ? 'bar moved' : 'bar'}>
        {back && <IconButton icon={backIcon} label={say('Back', 'Înapoi')} onClick={back} />}
        <div className={large ? 'bar-title late' : 'bar-title'} aria-hidden={large}>
          {barTitle ?? title}
        </div>
        {actions}
      </header>
      {head}
      <div className="scroll" onScroll={scroll}>
        {large && <h1 className="title">{title}</h1>}
        {children}
      </div>
      {foot}
    </section>
  );
}

export function Empty({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <b>{title}</b>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function Segments<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="segments" role="radiogroup" aria-label={label}>
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={key === value}
          onClick={() => onChange(key)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  lines,
  focus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  lines?: boolean;
  focus?: boolean;
}) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    autoComplete: 'off',
    autoFocus: focus,
    'data-focus': focus || undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <div className="field">
      <label htmlFor={id}>
        <span className="soft small">{label}</span>
      </label>
      <div className="input">
        {lines ? <textarea {...shared} /> : <input {...shared} type="text" enterKeyHint="done" />}
      </div>
    </div>
  );
}

const written = (value: number | undefined) => (value === undefined ? '' : formatForField(value));

/** A number typed with the keyboard of the phone. A comma and a point both work. */
export function NumberField({
  label,
  value,
  onChange,
  unit,
  focus,
  whole,
  placeholder,
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  unit?: string;
  focus?: boolean;
  whole?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const [text, setText] = useState(() => written(value));
  // The value can also change from outside, for example by choosing a portion.
  if (readNumber(text) !== value) setText(written(value));
  return (
    <div className="field">
      <label htmlFor={id}>
        <span className="soft small">{label}</span>
      </label>
      <div className="input">
        <input
          id={id}
          type="text"
          inputMode={whole ? 'numeric' : 'decimal'}
          enterKeyHint="done"
          autoComplete="off"
          // biome-ignore lint/a11y/noAutofocus: the sheet was opened to write this number
          autoFocus={focus}
          data-focus={focus || undefined}
          value={text}
          placeholder={placeholder}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          onChange={(event) => {
            const next = event.target.value.replace(whole ? /\D/g : /[^\d.,]/g, '').slice(0, 7);
            if (next && readNumber(next) === undefined && !/^[.,]$/.test(next)) return;
            setText(next);
            onChange(readNumber(next));
          }}
        />
        {unit && <span className="unit">{unit}</span>}
      </div>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  label,
  action,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  action?: ReactNode;
}) {
  return (
    <div className="field search">
      <div className="input">
        <Icon name="search" size={22} />
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          aria-label={label}
          placeholder={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        />
        {value ? (
          <IconButton
            icon="close"
            label={say('Clear the search', 'Golește căutarea')}
            onClick={() => onChange('')}
          />
        ) : (
          action
        )}
      </div>
    </div>
  );
}

/** The time now, told every second while it is needed. */
export function useNow(running = true): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

/** Changes at midnight, and when the phone is opened on another day. */
export const today = createStore(dayOf(Date.now()));
const lookAtDay = () => today.set(dayOf(Date.now()));
setInterval(lookAtDay, 30_000);
document.addEventListener('visibilitychange', lookAtDay);
