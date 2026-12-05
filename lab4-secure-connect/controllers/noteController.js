const Note = require('../models/Note');
const appEvents = require('../events/appEvents');

// POST /api/notes - Create a note
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id,
    });

    appEvents.emit('noteCreated', { userId: req.user.id, noteTitle: note.title });

    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create note', error: error.message });
  }
};

// GET /api/notes - Get all notes for logged-in user
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch notes', error: error.message });
  }
};

// GET /api/notes/:id - Get a single note (owner or admin)
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this note' });
    }

    return res.status(200).json(note);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching note', error: error.message });
  }
};

// PUT /api/notes/:id - Update a note (owner only)
const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this note' });
    }

    note.title = req.body.title ?? note.title;
    note.content = req.body.content ?? note.content;
    const updatedNote = await note.save();

    return res.status(200).json(updatedNote);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update note', error: error.message });
  }
};

// DELETE /api/notes/:id - Delete a note (owner or admin)
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (note.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this note' });
    }

    await note.deleteOne();
    return res.status(200).json({ message: 'Note deleted', id: req.params.id });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete note', error: error.message });
  }
};

// GET /api/notes/admin/all - RBAC Admin-only route
const getAllNotesAdmin = async (req, res) => {
  try {
    const allNotes = await Note.find().populate('owner', 'username email role');
    return res.status(200).json(allNotes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch all notes', error: error.message });
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getAllNotesAdmin,
};