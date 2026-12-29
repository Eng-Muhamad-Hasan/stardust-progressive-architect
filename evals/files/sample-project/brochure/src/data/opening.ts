export interface OpeningDay {
  day: string;
  opens: string;
  closes: string;
}

export const openingDays: OpeningDay[] = [
  { day: 'Thursday', opens: '10:00', closes: '17:00' },
  { day: 'Friday', opens: '10:00', closes: '17:00' },
  { day: 'Saturday', opens: '09:00', closes: '15:00' },
];
