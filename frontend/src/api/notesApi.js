// frontend/src/api/notesApi.js
import axios from 'axios';

const baseURL = 'http://localhost:5000/api/notes';

export const fetchNotes = async () => {
  const { data } = await axios.get(baseURL);
  return data;
};

export const addNote = async (note) => {
  const { data } = await axios.post(baseURL, note);
  return data;
};

export const updateNote = async ({ id, ...note }) => {
  const { data } = await axios.put(`${baseURL}/${id}`, note);
  return data;
};

export const deleteNote = async (id) => {
  const { data } = await axios.delete(`${baseURL}/${id}`);
  return data;
};