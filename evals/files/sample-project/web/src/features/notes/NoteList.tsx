'use client';

import { useEffect, useMemo, useState } from 'react';
import EmptyState from '@/components/Empty-State';
import ModalDialog from '@/components/modal-Dialog';
import { useDocumentTitle } from '@/hooks/usedocumenttitle';
import { formatDate } from '@/utils/helpers';
import NoteForm from './NoteForm';
import {
  NOTES_STORAGE_KEY,
  createNote,
  filterNotes,
  noteExcerpt,
  parseNotes,
  removeNote,
  sortNotes,
  togglePinned,
  type Note,
  type NoteDraft,
} from './notes';

export default function NoteList() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Note | null>(null);

  useDocumentTitle('Notes');

  useEffect(() => {
    setNotes(parseNotes(window.localStorage.getItem(NOTES_STORAGE_KEY)));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  }, [notes, loaded]);

  const visible = useMemo(() => sortNotes(filterNotes(notes, query)), [notes, query]);

  const handleAdd = (draft: NoteDraft) => setNotes((current) => [...current, createNote(draft)]);

  const confirmDelete = () => {
    if (pendingDelete) setNotes((current) => removeNote(current, pendingDelete.id));
    setPendingDelete(null);
  };

  return (
    <section className="notes">
      <header className="page__header">
        <h1>Notes</h1>
        <input
          className="form-input"
          type="search"
          placeholder="Search notes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </header>

      <NoteForm onAdd={handleAdd} />

      <h2 className="notes__heading">Newest first</h2>
      {visible.length === 0 ? (
        <EmptyState
          title={query ? 'No notes match your search' : 'No notes yet'}
          hint="Keep sizes, gift ideas and reorder reminders here."
        />
      ) : (
        <ul className="notes__list">
          {visible.map((note) => (
            <li key={note.id} className={note.pinned ? 'card note note--pinned' : 'card note'}>
              <h3>{note.title}</h3>
              <p>{noteExcerpt(note)}</p>
              <p className="text-muted">{formatDate(note.createdAt)}</p>
              <div className="form-actions">
                <button type="button" className="btn btn-link" onClick={() => setNotes((current) => togglePinned(current, note.id))}>
                  {note.pinned ? 'Unpin' : 'Pin'}
                </button>
                <button type="button" className="btn btn-link" onClick={() => setPendingDelete(note)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ModalDialog open={pendingDelete !== null} title="Delete this note?" onClose={() => setPendingDelete(null)}>
        <p>“{pendingDelete?.title}” will be removed from this browser.</p>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setPendingDelete(null)}>
            Keep it
          </button>
          <button type="button" className="btn btn-danger" onClick={confirmDelete}>
            Delete
          </button>
        </div>
      </ModalDialog>
    </section>
  );
}
