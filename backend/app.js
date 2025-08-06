// app.js
const express = require('express');
const app = express();
const cors = require('cors');
const noteRoutes = require('./routes/notesRoute');
const { prisma } = require('./lib/db');

app.use(cors());
app.use(express.json());
app.use('/api/notes', noteRoutes);

app.listen(5000,'0.0.0.0', () => console.log('Server running on port 5000'));