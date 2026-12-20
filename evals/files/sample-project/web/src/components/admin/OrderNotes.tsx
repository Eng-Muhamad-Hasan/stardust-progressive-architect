'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Note = {
  id: string;
  order_id: string | null;
  author_id: string | null;
  body: string | null;
  created_at: string;
};

export default function OrderNotes({ orderId }: { orderId: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    supabase.from('notes').select('*').eq('order_id', orderId).order('created_at', { ascending: false }).then(({ data, error: notesError }) => {
      if (cancelled) return;
      if (notesError) {
        setError('Could not load notes.');
      } else {
        setNotes((data as Note[]) || []);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;

    setSaving(true);
    setError('');
    const token = localStorage.getItem('orbit_token');
    try {
      const res = await fetch('http://localhost:3000/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ order_id: orderId, body: draft }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.message || 'Could not save the note.');
      } else {
        setNotes((current) => [json.data, ...current]);
        setDraft('');
      }
    } catch {
      setError('Could not save the note.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="order-notes">
      <h4 className="order-notes__title">Staff notes</h4>

      <form className="order-notes__form" onSubmit={addNote}>
        <textarea
          className="form-input form-textarea"
          rows={2}
          placeholder="Add a note for the team"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="btn btn-primary btn-sm" type="submit" disabled={saving || !draft.trim()}>
          {saving ? 'Saving…' : 'Add note'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      {notes.length === 0 ? (
        <p className="text-muted">No notes on this order.</p>
      ) : (
        <ul className="order-notes__list">
          {notes.map((note) => (
            <li key={note.id} className="order-notes__item">
              <p>{note.body}</p>
              <small>
                {note.author_id ? `Staff ${note.author_id.slice(0, 6)}` : 'System'} ·{' '}
                {new Date(note.created_at).toLocaleString('en-US')}
              </small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
