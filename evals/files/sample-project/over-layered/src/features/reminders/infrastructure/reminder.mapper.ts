import type { Reminder } from '../domain/reminder.entity.ts';

export interface ReminderRecord {
  id: string;
  memberId: string;
  text: string;
  dueAt: string;
}

export function toRecord(reminder: Reminder): ReminderRecord {
  return { id: reminder.id, memberId: reminder.memberId, text: reminder.text, dueAt: reminder.dueAt };
}

export function toEntity(record: ReminderRecord): Reminder {
  return { id: record.id, memberId: record.memberId, text: record.text, dueAt: record.dueAt };
}
