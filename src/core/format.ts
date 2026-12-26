import { addDays, dateOf } from './dates.ts';
import { languageNow, say } from './language.ts';

const LB = 2.204_622_621_8;

/** Every way of writing numbers and dates, made once for each language. */
const formatsFor = (locale: string) => {
  const number = (options: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options);
  const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
  return {
    whole: number({ maximumFractionDigits: 0 }),
    short: number({ maximumFractionDigits: 1 }),
    exact: number({ maximumFractionDigits: 2 }),
    field: number({ maximumFractionDigits: 2, useGrouping: false }),
    dayLong: date({ weekday: 'long', day: 'numeric', month: 'long' }),
    dayShort: date({ day: 'numeric', month: 'short' }),
    dayYear: date({ day: 'numeric', month: 'short', year: 'numeric' }),
    monthLong: date({ month: 'long', year: 'numeric' }),
    monthShort: date({ month: 'short' }),
    time: date({ hour: '2-digit', minute: '2-digit' }),
  };
};
// British dates: the day before the month and 24 hours, the same as in Romanian.
const FORMATS = { en: formatsFor('en-GB'), ro: formatsFor('ro-RO') };
const formats = () => FORMATS[languageNow()];

export const formatWhole = (value: number) => formats().whole.format(Math.round(value) || 0);
export const formatShort = (value: number) => formats().short.format(value);
export const formatNumber = (value: number) => formats().exact.format(value);
/** Without the mark between thousands, for a number that is typed. */
export const formatForField = (value: number) => formats().field.format(value);
export const decimalMark = () => say('.', ',');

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

export const capital = (text: string) => text.charAt(0).toLocaleUpperCase('ro') + text.slice(1);

export const formatDay = (day: string) => capital(formats().dayLong.format(dateOf(day)));
export const formatDayShort = (day: string) => formats().dayShort.format(dateOf(day));
export const formatDayYear = (day: string) => formats().dayYear.format(dateOf(day));
export const formatMonth = (month: string) =>
  capital(formats().monthLong.format(dateOf(`${month}-01`)));
export const formatMonthShort = (day: string) =>
  formats().monthShort.format(dateOf(day)).replace('.', '');
export const formatTime = (at: number) => formats().time.format(at);

export function nameOfDay(day: string, today: string): string {
  if (day === today) return say('Today', 'Azi');
  if (day === addDays(today, -1)) return say('Yesterday', 'Ieri');
  if (day === addDays(today, 1)) return say('Tomorrow', 'Mâine');
  return formatDayShort(day);
}

/** A number with its word. Romanian says "2 serii" but "20 de serii". */
export function count(value: number, one: string, many: string): string {
  if (value === 1) return `1 ${one}`;
  const tail = value % 100;
  const link = languageNow() === 'ro' && value !== 0 && (tail === 0 || tail >= 20) ? ' de' : '';
  return `${formatWhole(value)}${link} ${many}`;
}
