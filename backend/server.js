require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const Todo = require('./models/Todo');

const app = express();
app.use(cors());
app.use(express.json());

// If you later want to serve the frontend from backend/public, uncomment these lines:
// app.use(express.static(path.join(__dirname, 'public')));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-app';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// REST API

// Get all todos
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create todo
app.post('/api/todos', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text required' });
    const todo = new Todo({ text: text.trim() });
    await todo.save();
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update todo (edit text or completed)
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {};
    if (typeof req.body.text === 'string') updates.text = req.body.text.trim();
    if (typeof req.body.completed === 'boolean') updates.completed = req.body.completed;
    const todo = await Todo.findByIdAndUpdate(id, updates, { new: true });
    if (!todo) return res.status(404).json({ error: 'Not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Optional: bulk delete completed (uncomment to use)
// app.delete('/api/todos', async (req, res) => {
//   try {
//     const result = await Todo.deleteMany({ completed: true });
//     res.json({ deletedCount: result.deletedCount });
//   } catch (err) {
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// If serving frontend from backend/public (uncomment):
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});