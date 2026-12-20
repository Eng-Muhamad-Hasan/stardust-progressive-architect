import { slugify } from '@/utils/helpers';

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  pinned: boolean;
}

export interface NoteDraft {
  title: string;
  body: string;
}

export const MAX_TITLE_LENGTH = 80;
export const MAX_BODY_LENGTH = 2000;
export const NOTES_STORAGE_KEY = 'orbit-notes';

/** Returns the reason a draft cannot be saved, or null when it is fine. */
export function validateNote(draft: NoteDraft): string | null {
  const title = draft.title.trim();
  if (title === '') return 'Give the note a title.';
  if (title.length > MAX_TITLE_LENGTH) return `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  if (draft.body.length > MAX_BODY_LENGTH) return `Keep the note under ${MAX_BODY_LENGTH} characters.`;
  return null;
}

export function createNote(draft: NoteDraft, now: Date = new Date()): Note {
  const title = draft.title.trim();
  return {
    id: `${slugify(title) || 'note'}-${now.getTime().toString(36)}`,
    title,
    body: draft.body.trim(),
    createdAt: now.toISOString(),
    pinned: false,
  };
}

/** Sorts notes newest first. The input array is left untouched. */
export function sortNotes(notes: readonly Note[]): Note[] {
  return [...notes].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}

/** Case-insensitive search over title and body. An empty query matches everything. */
export function filterNotes(notes: readonly Note[], query: string): Note[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') return [...notes];
  return notes.filter(
    (note) => note.title.toLowerCase().includes(needle) || note.body.toLowerCase().includes(needle),
  );
}

/** First line of the body, cut at a word boundary when it is longer than `max`. */
export function noteExcerpt(note: Pick<Note, 'body'>, max = 120): string {
  const firstLine = note.body.split('\n')[0].trim();
  if (firstLine.length <= max) return firstLine;
  const cut = firstLine.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function togglePinned(notes: readonly Note[], id: string): Note[] {
  return notes.map((note) => (note.id === id ? { ...note, pinned: !note.pinned } : note));
}

export function removeNote(notes: readonly Note[], id: string): Note[] {
  return notes.filter((note) => note.id !== id);
}

/** Reads notes back from storage text. Anything that is not a list of notes yields an empty list. */
export function parseNotes(raw: string | null): Note[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is Note =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as Note).id === 'string' &&
        typeof (entry as Note).title === 'string' &&
        typeof (entry as Note).createdAt === 'string',
    );
  } catch {
    return [];
  }
}
