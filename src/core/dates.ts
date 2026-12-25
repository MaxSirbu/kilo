/** Days are written as 2026-12-25, in the time zone of the phone. */

const pad = (value: number) => String(value).padStart(2, '0');

export function dayOf(time: number | Date): string {
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Noon, so that a change of the clock never moves it into another day. */
export function dateOf(day: string): Date {
  const [year = 1970, month = 1, date = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

export function addDays(day: string, days: number): string {
  const date = dateOf(day);
  date.setDate(date.getDate() + days);
  return dayOf(date);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 86_400_000);
}

/** The Monday of the week. */
export function weekOf(day: string): string {
  return addDays(day, -((dateOf(day).getDay() + 6) % 7));
}

export const monthOf = (day: string) => day.slice(0, 7);

export function addMonths(month: string, months: number): string {
  const [year = 1970, index = 1] = month.split('-').map(Number);
  return dayOf(new Date(year, index - 1 + months, 1, 12)).slice(0, 7);
}

/** The days of a month in rows of seven, starting with Monday. Empty places are null. */
export function monthGrid(month: string): (string | null)[] {
  const first = `${month}-01`;
  const before = daysBetween(weekOf(first), first);
  const count = daysBetween(first, `${addMonths(month, 1)}-01`);
  const cells: (string | null)[] = Array(before).fill(null);
  for (let index = 0; index < count; index++) cells.push(addDays(first, index));
  while (cells.length % 7) cells.push(null);
  return cells;
}
