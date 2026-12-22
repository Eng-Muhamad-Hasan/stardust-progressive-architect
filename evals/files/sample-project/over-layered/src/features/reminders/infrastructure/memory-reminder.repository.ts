import { ReminderRuleError } from '../domain/reminder-rule.error.ts';
import type { Reminder } from '../domain/reminder.entity.ts';
import type { ReminderRepository } from '../domain/reminder.repository.ts';
import { toEntity, toRecord, type ReminderRecord } from './reminder.mapper.ts';

export class MemoryReminderRepository implements ReminderRepository {
  private readonly records: ReminderRecord[] = [];

  findByMember(memberId: string): Reminder[] {
    return this.records
      .filter((record) => record.memberId === memberId)
      .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))
      .map(toEntity);
  }

  save(reminder: Reminder): Reminder {
    // the desk tablet sends the form twice when the connection drops
    const repeated = this.records.some(
      (record) =>
        record.memberId === reminder.memberId && record.text === reminder.text && record.dueAt === reminder.dueAt,
    );
    if (repeated) throw new ReminderRuleError('You already have this reminder');

    this.records.push(toRecord(reminder));
    return reminder;
  }
}
