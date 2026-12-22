import type { Reminder } from './reminder.entity.ts';

export interface ReminderRepository {
  findByMember(memberId: string): Reminder[];
  save(reminder: Reminder): Reminder;
}
