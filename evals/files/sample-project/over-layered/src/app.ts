import { createLabel, listLabels } from './features/labels/labels.ts';
import { createRemindersModule } from './features/reminders/reminders.module.ts';
import { createRoom, listRooms } from './features/rooms/rooms.ts';
import { fail, type ApiRequest, type ApiResponse } from './shared/http.ts';

const reminders = createRemindersModule();

const routes: Record<string, (request: ApiRequest) => ApiResponse> = {
  'GET /labels': listLabels,
  'POST /labels': createLabel,
  'GET /rooms': listRooms,
  'POST /rooms': createRoom,
  'GET /reminders': (request) => reminders.controller.list(request),
  'POST /reminders': (request) => reminders.controller.create(request),
};

export function handle(request: ApiRequest): ApiResponse {
  const route = routes[`${request.method} ${request.path}`];
  return route ? route(request) : fail(404, 'Not found');
}
