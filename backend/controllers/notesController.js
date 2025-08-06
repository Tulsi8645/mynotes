// backend/controllers/noteController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getNotes = async (req, res) => {
  const notes = await prisma.note.findMany();
  res.json(notes);
};

exports.createNote = async (req, res) => {
  const { title, content } = req.body;
  const note = await prisma.note.create({ data: { title, content } });
  res.json(note);
};

exports.updateNote = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const note = await prisma.note.update({
    where: { id },
    data: { title, content },
  });
  res.json(note);
};

exports.deleteNote = async (req, res) => {
  const { id } = req.params;
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }
  await prisma.note.delete({ where: { id } });
  res.json({ message: 'Note deleted' });
};
