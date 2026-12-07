const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const NOTES_FILE = path.join(__dirname, 'notes.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readNotes() {
  if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(NOTES_FILE, '[]');
  }
  const data = fs.readFileSync(NOTES_FILE, 'utf8');
  return JSON.parse(data || '[]');
}

function writeNotes(notes) {
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

// GET /notes
app.get('/notes', (req, res) => {
  const notes = readNotes();
  res.json(notes);
});

// POST /notes
app.post('/notes', (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Note text is required' });
  }
  const notes = readNotes();
  const newNote = {
    id: Date.now().toString(),
    text: text.trim(),
    createdAt: new Date().toISOString()
  };
  notes.unshift(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

// DELETE /notes/:id
app.delete('/notes/:id', (req, res) => {
  const { id } = req.params;
  const notes = readNotes();
  const filtered = notes.filter((n) => n.id !== id);
  if (filtered.length === notes.length) {
    return res.status(404).json({ error: 'Note not found' });
  }
  writeNotes(filtered);
  res.json({ message: 'Deleted', id });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});