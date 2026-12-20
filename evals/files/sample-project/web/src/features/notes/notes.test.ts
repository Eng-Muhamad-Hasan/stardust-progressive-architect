import { describe, expect, it } from 'vitest';
import {
  MAX_TITLE_LENGTH,
  createNote,
  filterNotes,
  noteExcerpt,
  parseNotes,
  removeNote,
  togglePinned,
  validateNote,
  type Note,
} from './notes';

const notes: Note[] = [
  { id: 'gift-ideas-1', title: 'Gift ideas', body: 'Star chart poster for Sam', createdAt: '2025-03-01T09:00:00.000Z', pinned: false },
  { id: 'sizes-2', title: 'Sizes', body: 'Mugs come in 300 ml and 450 ml', createdAt: '2025-03-04T09:00:00.000Z', pinned: true },
];

describe('validateNote', () => {
  it('requires a title', () => {
    expect(validateNote({ title: '   ', body: 'text' })).toBe('Give the note a title.');
  });

  it('limits the title length', () => {
    expect(validateNote({ title: 'x'.repeat(MAX_TITLE_LENGTH + 1), body: '' })).toContain('under 80 characters');
  });

  it('accepts a normal draft', () => {
    expect(validateNote({ title: 'Reorder filters', body: 'Every three months' })).toBeNull();
  });
});

describe('createNote', () => {
  it('builds an unpinned note with a slug-based id', () => {
    const now = new Date('2025-03-12T10:00:00.000Z');
    const note = createNote({ title: '  Reorder Filters ', body: ' Every three months ' }, now);
    expect(note.title).toBe('Reorder Filters');
    expect(note.body).toBe('Every three months');
    expect(note.createdAt).toBe('2025-03-12T10:00:00.000Z');
    expect(note.pinned).toBe(false);
    expect(note.id.startsWith('reorder-filters-')).toBe(true);
  });
});

describe('filterNotes', () => {
  it('matches title or body without caring about case', () => {
    expect(filterNotes(notes, 'POSTER').map((note) => note.id)).toEqual(['gift-ideas-1']);
    expect(filterNotes(notes, 'sizes').map((note) => note.id)).toEqual(['sizes-2']);
  });

  it('returns every note for an empty query', () => {
    expect(filterNotes(notes, '  ')).toHaveLength(2);
  });
});

describe('noteExcerpt', () => {
  it('keeps short first lines as they are', () => {
    expect(noteExcerpt({ body: 'Short line\nSecond line' })).toBe('Short line');
  });

  it('cuts long lines at a word boundary', () => {
    expect(noteExcerpt({ body: 'Mugs come in 300 ml and 450 ml' }, 18)).toBe('Mugs come in 300…');
  });
});

describe('note list changes', () => {
  it('toggles the pinned flag of one note', () => {
    const toggled = togglePinned(notes, 'gift-ideas-1');
    expect(toggled.find((note) => note.id === 'gift-ideas-1')?.pinned).toBe(true);
    expect(notes[0].pinned).toBe(false);
  });

  it('removes a note by id', () => {
    expect(removeNote(notes, 'sizes-2').map((note) => note.id)).toEqual(['gift-ideas-1']);
  });
});

describe('parseNotes', () => {
  it('round-trips stored notes', () => {
    expect(parseNotes(JSON.stringify(notes))).toEqual(notes);
  });

  it('ignores broken or foreign data', () => {
    expect(parseNotes(null)).toEqual([]);
    expect(parseNotes('{not json')).toEqual([]);
    expect(parseNotes('[{"id": 5}, "text"]')).toEqual([]);
  });
});
