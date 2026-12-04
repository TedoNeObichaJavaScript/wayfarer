import type { Entry } from '../types/entry';
import { formatDate } from './date';
import { mapsUrl } from './geo';

/** Plain-text summary of a memory for the system share sheet (messengers, mail, notes…). */
export function buildShareMessage(entry: Entry): string {
  const stars = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
  const lines = [`${entry.title} ${stars}`, `${entry.place} · ${formatDate(entry.visitedAt)}`];

  const notes = entry.description.trim();
  if (notes) lines.push('', notes);
  if (entry.location) lines.push('', mapsUrl(entry.location));

  lines.push('', 'Shared from my Wayfarer travel journal');
  return lines.join('\n');
}
