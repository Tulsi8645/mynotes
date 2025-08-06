import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchNotes, addNote, updateNote, deleteNote } from './api/notesApi';
import { useState } from 'react';

function App() {
  const queryClient = useQueryClient();
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [editingNote, setEditingNote] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: fetchNotes,
  });

  const addMutation = useMutation({
    mutationFn: addNote,
    onSuccess: () => queryClient.invalidateQueries(['notes']),
  });

  const updateMutation = useMutation({
    mutationFn: updateNote,
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      setEditingNote(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => queryClient.invalidateQueries(['notes']),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addMutation.mutate(newNote);
    setNewNote({ title: '', content: '' });
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(editingNote);
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="p-6 max-w-7xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-6 text-center">My Notes</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Form */}
        <div className="w-full md:w-1/2">
          <form onSubmit={handleSubmit} className="bg-white shadow-md rounded p-4">
            <input
              className="border border-gray-300 p-2 w-full mb-2 rounded"
              placeholder="Title"
              value={newNote.title}
              onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            />
            <textarea
              className="border border-gray-300 p-2 w-full mb-2 rounded"
              placeholder="Content"
              value={newNote.content}
              onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
            />
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded w-full"
              type="submit"
            >
              Add Note
            </button>
          </form>
        </div>

        {/* Right: Search + Notes */}
        <div className="w-full md:w-1/2">
          <div className="mb-4">
            <input
              className="border border-gray-300 p-2 w-full rounded"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="bg-white border border-gray-200 p-4 mb-4 rounded shadow hover:shadow-lg transition"
            >
              {editingNote?.id === note.id ? (
                <form onSubmit={handleUpdateSubmit}>
                  <input
                    className="border border-gray-300 p-2 w-full mb-2 rounded"
                    value={editingNote.title}
                    onChange={(e) =>
                      setEditingNote({ ...editingNote, title: e.target.value })
                    }
                  />
                  <textarea
                    className="border border-gray-300 p-2 w-full mb-2 rounded"
                    value={editingNote.content}
                    onChange={(e) =>
                      setEditingNote({ ...editingNote, content: e.target.value })
                    }
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNote(null)}
                      className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h3 className="font-bold text-lg">{note.title}</h3>
                  <p className="text-gray-700">{note.content}</p>
                  <div className="mt-3 flex gap-3">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => setEditingNote(note)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => deleteMutation.mutate(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>

  );
}

export default App;
