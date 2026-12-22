# Orbit desk

The internal API behind the office desk: labels, meeting rooms and personal reminders. One Node process, about forty people, everything kept in memory and rebuilt each morning.

- `npm test`
- `npm run typecheck`

Every route is listed in `src/app.ts`. The limits for reminders are explained to staff in the handbook; the messages they see come from `src/features/reminders/presentation/reminders.controller.ts`.
