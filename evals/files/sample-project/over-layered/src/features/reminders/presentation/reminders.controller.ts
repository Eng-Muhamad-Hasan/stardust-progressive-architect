import { fail, json, textField, type ApiRequest, type ApiResponse } from '../../../shared/http.ts';
import type { CreateReminderUseCase } from '../application/create-reminder.use-case.ts';
import type { ListRemindersUseCase } from '../application/list-reminders.use-case.ts';
import { ReminderRuleError } from '../domain/reminder-rule.error.ts';
import { toView } from './reminders.presenter.ts';

const MAX_TEXT_LENGTH = 200;

export class RemindersController {
  private readonly listReminders: ListRemindersUseCase;
  private readonly createReminder: CreateReminderUseCase;

  constructor(listReminders: ListRemindersUseCase, createReminder: CreateReminderUseCase) {
    this.listReminders = listReminders;
    this.createReminder = createReminder;
  }

  list(request: ApiRequest): ApiResponse {
    if (!request.memberId) return fail(401, 'Sign in first');
    return json(200, { reminders: this.listReminders.execute(request.memberId).map(toView) });
  }

  create(request: ApiRequest): ApiResponse {
    if (!request.memberId) return fail(401, 'Sign in first');

    const text = textField(request.body, 'text');
    if (!text) return fail(400, 'A reminder needs a text');
    if (text.length > MAX_TEXT_LENGTH) return fail(400, `A reminder has at most ${MAX_TEXT_LENGTH} characters`);

    const dueAt = textField(request.body, 'dueAt');
    if (Number.isNaN(Date.parse(dueAt))) return fail(400, 'dueAt must be a date');

    try {
      const reminder = this.createReminder.execute({ memberId: request.memberId, text, dueAt });
      return json(201, { reminder: toView(reminder) });
    } catch (error) {
      if (error instanceof ReminderRuleError) return fail(409, error.message);
      throw error;
    }
  }
}
