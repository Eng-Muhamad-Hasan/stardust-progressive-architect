import { randomUUID } from 'node:crypto';
import { fail, json, textField, type ApiRequest, type ApiResponse } from '../../shared/http.ts';

export interface Room {
  id: string;
  name: string;
  seats: number;
}

const MAX_SEATS = 60;

const rooms: Room[] = [];

export function listRooms(): ApiResponse {
  return json(200, { rooms: [...rooms].sort((a, b) => a.name.localeCompare(b.name)) });
}

export function createRoom(request: ApiRequest): ApiResponse {
  if (!request.memberId) return fail(401, 'Sign in first');

  const name = textField(request.body, 'name');
  if (!name) return fail(400, 'A room needs a name');

  const seats = (request.body as { seats?: unknown }).seats;
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    return fail(400, `Seats must be a whole number from 1 to ${MAX_SEATS}`);
  }

  const room: Room = { id: randomUUID(), name, seats };
  rooms.push(room);
  return json(201, { room });
}
