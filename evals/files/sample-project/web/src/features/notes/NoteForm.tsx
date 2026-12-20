'use client';

import { useState, type FormEvent } from 'react';
import { MAX_BODY_LENGTH, MAX_TITLE_LENGTH, validateNote, type NoteDraft } from './notes';

interface NoteFormProps {
  onAdd: (draft: NoteDraft) => void;
}

const EMPTY_DRAFT: NoteDraft = { title: '', body: '' };

export default function NoteForm({ onAdd }: NoteFormProps) {
  const [draft, setDraft] = useState<NoteDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = validateNote(draft);
    setError(problem);
    if (problem) return;
    onAdd(draft);
    setDraft(EMPTY_DRAFT);
  };

  return (
    <form className="form note-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="note-title">
          Title
        </label>
        <input
          id="note-title"
          className="form-input"
          value={draft.title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })}
        />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="note-body">
          Note
        </label>
        <textarea
          id="note-body"
          className="form-input"
          rows={4}
          value={draft.body}
          maxLength={MAX_BODY_LENGTH}
          onChange={(event) => setDraft({ ...draft, body: event.target.value })}
        />
        <p className="form-hint">
          {draft.body.length} / {MAX_BODY_LENGTH}
        </p>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Add note
        </button>
      </div>
    </form>
  );
}
