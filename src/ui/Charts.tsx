import { type PointerEvent, useLayoutEffect, useRef, useState } from 'react';

export interface Point {
  label: string;
  value: number;
}

const HEIGHT = 168;
const TOP = 10;
const FLOOR = HEIGHT - 24;
const RIGHT = 40;

/** Round numbers for the lines behind a chart. */
export function ticksFor(low: number, high: number): number[] {
  const span = high - low || Math.abs(high) || 1;
  const rough = span / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((one) => one * power >= rough) ?? 10) * power;
  const ticks: number[] = [];
  for (let at = Math.floor(low / step); at * step < high + step; at++) {
    ticks.push(Number((at * step).toPrecision(12)));
  }
  return ticks;
}

function useWidth() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const watch = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return { box, width };
}

interface Props {
  points: readonly Point[];
  /** What the chart shows, read out before its numbers. */
  title: string;
  format: (value: number) => string;
  axis?: (value: number) => string;
  /** Written next to the value while no point is touched. */
  summary?: { value: string; text: string };
  goal?: number;
}

function useTouch(count: number, placeOf: (x: number) => number) {
  const [chosen, setChosen] = useState<number | null>(null);
  const look = (event: PointerEvent<HTMLDivElement>) => {
    const svg = event.currentTarget.querySelector('svg');
    if (!svg || count === 0) return;
    const at = placeOf(event.clientX - svg.getBoundingClientRect().left);
    setChosen(Math.min(count - 1, Math.max(0, at)));
  };
  return {
    chosen: chosen !== null && chosen < count ? chosen : null,
    handlers: {
      onPointerDown: look,
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        if (event.buttons || event.pointerType === 'mouse') look(event);
      },
      onPointerUp: () => setChosen(null),
      onPointerCancel: () => setChosen(null),
      onPointerLeave: () => setChosen(null),
    },
  };
}

function Value({ points, chosen, format, summary }: Props & { chosen: number | null }) {
  const point = chosen === null ? points.at(-1) : points[chosen];
  const shown =
    chosen === null && summary
      ? summary
      : { value: point ? format(point.value) : '–', text: point?.label ?? '' };
  return (
    <p className="chart-value">
      <b>{shown.value}</b>
      <span className="soft small">{shown.text}</span>
    </p>
  );
}

function Grid({
  ticks,
  y,
  right,
  axis,
}: {
  ticks: number[];
  y: (value: number) => number;
  right: number;
  axis: (value: number) => string;
}) {
  return ticks.map((tick) => (
    <g key={tick}>
      <line className="grid" x1={0} x2={right} y1={y(tick)} y2={y(tick)} />
      <text x={right + 6} y={y(tick) + 4}>
        {axis(tick)}
      </text>
    </g>
  ));
}

/** The numbers of a chart, for whoever listens to the screen instead of looking at it. */
function Numbers({ points, title, format }: Props) {
  return (
    <table className="unseen">
      <caption>{title}</caption>
      <tbody>
        {points.map((point, at) => (
          <tr key={at}>
            <th scope="row">{point.label}</th>
            <td>{format(point.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function LineChart(props: Props) {
  const { points, format, axis = format } = props;
  const { box, width } = useWidth();
  const right = width - RIGHT;
  const values = points.map((point) => point.value);
  const ticks = ticksFor(Math.min(...values), Math.max(...values));
  const low = ticks[0] ?? 0;
  const high = ticks.at(-1) ?? 1;
  const y = (value: number) => FLOOR - ((value - low) / (high - low || 1)) * (FLOOR - TOP);
  const step = points.length > 1 ? (right - 12) / (points.length - 1) : 0;
  const x = (at: number) => (points.length > 1 ? 6 + at * step : right / 2);
  const { chosen, handlers } = useTouch(points.length, (at) =>
    step ? Math.round((at - 6) / step) : 0,
  );
  const line = points
    .map((point, at) => `${at ? 'L' : 'M'}${x(at).toFixed(1)} ${y(point.value).toFixed(1)}`)
    .join('');
  const last = points.length - 1;
  const marked = chosen ?? last;
  const dots = points.length <= 24;

  return (
    <figure>
      <Value {...props} chosen={chosen} />
      <div className="chart" {...handlers}>
        <div ref={box}>
          <svg height={HEIGHT} aria-hidden="true">
            <Grid ticks={ticks} y={y} right={right} axis={axis} />
            {points.length > 1 && (
              <path className="area" d={`${line}L${x(last)} ${FLOOR}L${x(0)} ${FLOOR}Z`} />
            )}
            <path className="line" d={line} />
            {chosen !== null && (
              <line className="cross" x1={x(chosen)} x2={x(chosen)} y1={TOP} y2={FLOOR} />
            )}
            {points.map(
              (point, at) =>
                (dots || at === marked) && (
                  <circle
                    key={at}
                    className="dot"
                    cx={x(at)}
                    cy={y(point.value)}
                    r={at === marked ? 6 : 4}
                  />
                ),
            )}
            <text x={0} y={HEIGHT - 4}>
              {points[0]?.label}
            </text>
            {points.length > 1 && (
              <text x={right} y={HEIGHT - 4} textAnchor="end">
                {points[last]?.label}
              </text>
            )}
          </svg>
        </div>
      </div>
      <Numbers {...props} />
    </figure>
  );
}

export function BarChart(props: Props & { labels?: (at: number) => string | undefined }) {
  const { points, format, axis = format, goal, labels } = props;
  const { box, width } = useWidth();
  const right = width - RIGHT;
  const ticks = ticksFor(0, Math.max(goal ?? 0, 1, ...points.map((point) => point.value)));
  const high = ticks.at(-1) ?? 1;
  const y = (value: number) => FLOOR - (value / high) * (FLOOR - TOP);
  const slot = right / Math.max(1, points.length);
  const wide = Math.min(28, slot - Math.max(2, slot * 0.25));
  const { chosen, handlers } = useTouch(points.length, (at) => Math.floor(at / slot));

  return (
    <figure>
      <Value {...props} chosen={chosen} />
      <div className="chart" {...handlers}>
        <div ref={box}>
          <svg height={HEIGHT} aria-hidden="true">
            <Grid ticks={ticks} y={y} right={right} axis={axis} />
            {points.map((point, at) => {
              const left = at * slot + (slot - wide) / 2;
              const top = y(point.value);
              const tall = FLOOR - top;
              const round = Math.min(4, tall, wide / 2);
              const label = labels?.(at);
              return (
                <g key={at}>
                  {point.value > 0 && (
                    <path
                      className={chosen !== null && chosen !== at ? 'bar-mark faint' : 'bar-mark'}
                      d={`M${left} ${FLOOR}v${-(tall - round)}q0 ${-round} ${round} ${-round}h${wide - 2 * round}q${round} 0 ${round} ${round}v${tall - round}z`}
                    />
                  )}
                  {label && (
                    <text x={left + wide / 2} y={HEIGHT - 4} textAnchor="middle">
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
            {goal !== undefined && goal > 0 && (
              <line className="goal" x1={0} x2={right} y1={y(goal)} y2={y(goal)} />
            )}
          </svg>
        </div>
      </div>
      <Numbers {...props} />
    </figure>
  );
}
