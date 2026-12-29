import type { OpeningDay } from './opening';

export function openingLabel({ day, opens, closes }: OpeningDay) {
  return `${day}, ${opens} to ${closes}`;
}
