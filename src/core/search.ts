/** Lower case, without the Romanian marks, so "gătit" and "gatit" are the same word. */
export function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9%]+/g, ' ')
    .trim();
}

/**
 * How well a text answers a search: 0 is no, more is better. Every typed word has to begin some
 * word of the name or of the extra words; hits in the name count more, and so does its beginning.
 */
export function score(query: string, name: string, words = ''): number {
  const asked = plain(query).split(' ').filter(Boolean);
  if (asked.length === 0) return 1;
  const own = plain(name);
  const ownWords = own.split(' ');
  const extra = plain(words).split(' ');
  let total = 0;
  for (const word of asked) {
    if (ownWords.includes(word)) total += 6;
    else if (ownWords.some((other) => other.startsWith(word))) total += 4;
    else if (extra.some((other) => other.startsWith(word))) total += 2;
    else return 0;
  }
  if (own.startsWith(asked.join(' '))) total += 5;
  return total + 1 / (1 + ownWords.length);
}

export function search<T>(
  query: string,
  list: readonly T[],
  read: (entry: T) => [name: string, words?: string],
): T[] {
  if (!plain(query)) return [...list];
  return list
    .map((entry) => ({ entry, points: score(query, ...read(entry)) }))
    .filter((hit) => hit.points > 0)
    .sort((a, b) => b.points - a.points)
    .map((hit) => hit.entry);
}
