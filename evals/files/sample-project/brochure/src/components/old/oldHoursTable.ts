import type { OpeningDay } from '../../data/opening';

export function oldHoursTable(days: OpeningDay[]) {
  return days.map((day) => [day.day, `${day.opens}-${day.closes}`]);
}
