import type { Reminder } from '../domain/reminder.entity.ts';

export interface ReminderView {
  id: string;
  text: string;
  dueAt: string;
}

export function toView(reminder: Reminder): ReminderView {
  return { id: reminder.id, text: reminder.text, dueAt: reminder.dueAt };
}
