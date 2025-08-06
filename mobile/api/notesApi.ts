import axios from 'axios';

// Update this URL to your actual API endpoint
// For development, you might need to use your computer's IP instead of localhost
const baseURL = 'http://192.168.1.66:5000/api/notes';


export interface Note {
  id: string;
  title: string;
  content: string;
}

export const fetchNotes = async (): Promise<Note[]> => {
  try {
    const { data } = await axios.get(baseURL);
    return data;
  } catch (error) {
    console.error('Error fetching notes:', error);
    return [];
  }
};

export const addNote = async (note: Omit<Note, 'id'>): Promise<Note> => {
  const { data } = await axios.post(baseURL, note);
  return data;
};

export const updateNote = async (note: Note): Promise<Note> => {
  const { id, ...noteData } = note;
  const { data } = await axios.put(`${baseURL}/${id}`, noteData);
  return data;
};

export const deleteNote = async (id: string): Promise<void> => {
  await axios.delete(`${baseURL}/${id}`);
};