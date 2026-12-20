import NoteList from '@/features/notes/NoteList';

export const metadata = { title: 'Notes · Orbit' };

export default function NotesPage() {
  return (
    <div className="page">
      <NoteList />
    </div>
  );
}
