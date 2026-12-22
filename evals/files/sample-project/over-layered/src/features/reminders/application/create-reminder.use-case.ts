import { randomUUID } from 'node:crypto';
import { ReminderRuleError } from '../domain/reminder-rule.error.ts';
import type { Reminder } from '../domain/reminder.entity.ts';
import type { ReminderRepository } from '../domain/reminder.repository.ts';
import type { CreateReminderDto } from './create-reminder.dto.ts';

const MAX_OPEN_REMINDERS = 20;

export class CreateReminderUseCase {
  private readonly repository: ReminderRepository;

  constructor(repository: ReminderRepository) {
    this.repository = repository;
  }

  execute(dto: CreateReminderDto): Reminder {
    if (Date.parse(dto.dueAt) <= Date.now()) {
      throw new ReminderRuleError('A reminder must be in the future');
    }

    const open = this.repository.findByMember(dto.memberId).filter((item) => Date.parse(item.dueAt) > Date.now());
    if (open.length >= MAX_OPEN_REMINDERS) {
      throw new ReminderRuleError(`You can have at most ${MAX_OPEN_REMINDERS} open reminders`);
    }

    return this.repository.save({ id: randomUUID(), memberId: dto.memberId, text: dto.text, dueAt: dto.dueAt });
  }
}
