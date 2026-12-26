import { useEffect, useState } from 'react';
import { say } from '../core/language.ts';
import type { Exercise, Muscle } from '../core/types.ts';
import { picturesOf } from '../data/pictures.ts';
import { BODY } from './body-paths.ts';

// Pictures that are not here, for example when they were not downloaded, are not asked for again.
const missing = new Set<string>();

/** The small picture in lists. Exercises without one show the first letter. */
export function Thumb({ exercise }: { exercise: Exercise }) {
  const path = picturesOf(exercise.id).at(-1);
  const [gone, setGone] = useState(!path || missing.has(path));
  return (
    <span className="thumb" aria-hidden="true">
      {path && !gone ? (
        <img
          src={path}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          onError={() => {
            missing.add(path);
            setGone(true);
          }}
        />
      ) : (
        exercise.name.charAt(0)
      )}
    </span>
  );
}

/** The start and the end of the movement, one after another. A tap stops them. */
export function Movement({ exercise }: { exercise: Exercise }) {
  const paths = picturesOf(exercise.id);
  const [end, setEnd] = useState(false);
  const [moving, setMoving] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [gone, setGone] = useState(paths.length === 0);
  const both = paths.length > 1;
  useEffect(() => {
    if (!moving || !both) return;
    const timer = setInterval(() => setEnd((now) => !now), 1300);
    return () => clearInterval(timer);
  }, [moving, both]);
  if (gone) return null;
  const pictures = paths.map((path, at) => (
    <img
      key={path}
      src={path}
      alt={at === 0 ? say(`How to do ${exercise.name}`, `Cum se face ${exercise.name}`) : ''}
      width={512}
      height={512}
      data-hidden={at === 1 && !end}
      onError={() => setGone(true)}
    />
  ));
  if (!both) return <div className="movement">{pictures}</div>;
  return (
    <button
      type="button"
      className="movement"
      aria-label={
        moving
          ? say('Stop the movement', 'Oprește mișcarea')
          : say('Show the movement', 'Arată mișcarea')
      }
      onClick={() => {
        // While it stands still, a tap moves it by one position.
        if (moving) setMoving(false);
        else {
          setEnd((now) => !now);
          setMoving(true);
        }
      }}
    >
      {pictures}
    </button>
  );
}

const FRONT = Object.entries(BODY.front);
const BACK = Object.entries(BODY.back);

/** The muscles that work: the main one in full colour, the ones that help lighter. */
export function BodyMap({
  main,
  also = [],
  levels,
}: {
  main?: Muscle;
  also?: readonly Muscle[];
  /** How much each muscle worked, from 0 to 1, instead of a main one. */
  levels?: Partial<Record<string, number>>;
}) {
  const look = (part: string) => {
    if (part === 'rest') return 'body-rest';
    if (part === main || main === 'full') return 'body-main';
    return also.some((muscle) => muscle === part) ? 'body-also' : 'body-idle';
  };
  const side = (parts: typeof FRONT) =>
    parts.map(([part, path]) => {
      const level = part === 'rest' ? undefined : levels?.[part];
      const strength = level && `${Math.round(25 + level * 75)}%`;
      return (
        <path
          key={part}
          className={look(part)}
          d={path}
          style={
            strength
              ? { fill: `color-mix(in srgb, var(--accent-fill) ${strength}, var(--bg))` }
              : undefined
          }
        />
      );
    });
  return (
    <div className="body-map" aria-hidden="true">
      <svg aria-hidden="true" viewBox="60 100 604 1240">
        {side(FRONT)}
      </svg>
      <svg aria-hidden="true" viewBox="784 100 604 1240">
        {side(BACK)}
      </svg>
    </div>
  );
}
