import type { Reminder } from '../domain/reminder.entity.ts';
import type { ReminderRepository } from '../domain/reminder.repository.ts';

export class ListRemindersUseCase {
  private readonly repository: ReminderRepository;

  constructor(repository: ReminderRepository) {
    this.repository = repository;
  }

  execute(memberId: string): Reminder[] {
    return this.repository.findByMember(memberId);
  }
}
