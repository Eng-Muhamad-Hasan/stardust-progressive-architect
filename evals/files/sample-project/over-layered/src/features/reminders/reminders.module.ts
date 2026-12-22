import { CreateReminderUseCase } from './application/create-reminder.use-case.ts';
import { ListRemindersUseCase } from './application/list-reminders.use-case.ts';
import { MemoryReminderRepository } from './infrastructure/memory-reminder.repository.ts';
import { RemindersController } from './presentation/reminders.controller.ts';

export function createRemindersModule() {
  const repository = new MemoryReminderRepository();
  return {
    controller: new RemindersController(new ListRemindersUseCase(repository), new CreateReminderUseCase(repository)),
  };
}
