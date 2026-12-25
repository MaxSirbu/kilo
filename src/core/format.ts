import { addDays, dateOf } from './dates.ts';

const LB = 2.204_622_621_8;

const whole = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 1 });
const exact = new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 });

export const formatWhole = (value: number) => whole.format(Math.round(value) || 0);
export const formatShort = (value: number) => short.format(value);
export const formatNumber = (value: number) => exact.format(value);

export type Units = 'kg' | 'lb';

export const toUnits = (kg: number, units: Units) =>
  units === 'kg' ? kg : Math.round(kg * LB * 100) / 100;
export const fromUnits = (value: number, units: Units) => (units === 'kg' ? value : value / LB);

export const formatWeight = (kg: number, units: Units) =>
  `${formatNumber(toUnits(kg, units))} ${units}`;

/** Reads what a person types: "82,5" and "82.5" are the same. */
export function readNumber(text: string): number | undefined {
  const clean = text.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^\d*\.?\d*$/.test(clean) || !/\d/.test(clean)) return undefined;
  return Number(clean);
}

/** 95 becomes 1:35 and 3700 becomes 1:01:40. */
export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = String(total % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

/** The digits of a clock typed from right to left: "130" is 1:30. */
export function readClock(digits: string): number {
  const clean = digits.replace(/\D/g, '').slice(-6).padStart(6, '0');
  return Number(clean.slice(0, 2)) * 3600 + Number(clean.slice(2, 4)) * 60 + Number(clean.slice(4));
}

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}

const dayLong = new Intl.DateTimeFormat('ro-RO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const dayShort = new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short' });
const dayYear = new Intl.DateTimeFormat('ro-RO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const monthLong = new Intl.DateTimeFormat('ro-RO', { month: 'long', year: 'numeric' });
const time = new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit' });

export const capital = (text: string) => text.charAt(0).toLocaleUpperCase('ro') + text.slice(1);

export const formatDay = (day: string) => capital(dayLong.format(dateOf(day)));
export const formatDayShort = (day: string) => dayShort.format(dateOf(day));
export const formatDayYear = (day: string) => dayYear.format(dateOf(day));
export const formatMonth = (month: string) => capital(monthLong.format(dateOf(`${month}-01`)));
export const formatTime = (at: number) => time.format(at);

export function nameOfDay(day: string, today: string): string {
  if (day === today) return 'Azi';
  if (day === addDays(today, -1)) return 'Ieri';
  if (day === addDays(today, 1)) return 'Mâine';
  return formatDayShort(day);
}

/** Romanian says "2 serii" but "20 de serii". */
export function count(value: number, one: string, many: string): string {
  if (value === 1) return `1 ${one}`;
  const tail = value % 100;
  const link = value !== 0 && (tail === 0 || tail >= 20) ? ' de' : '';
  return `${whole.format(value)}${link} ${many}`;
}
