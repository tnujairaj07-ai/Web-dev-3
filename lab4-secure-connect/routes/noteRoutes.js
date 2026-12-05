const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getAllNotesAdmin,
} = require('../controllers/noteController');

// Admin-only RBAC route (must be placed before /:id)
router.get('/admin/all', verifyToken, authorizeRoles('admin'), getAllNotesAdmin);

// Protected Notes CRUD routes
router.post('/', verifyToken, createNote);
router.get('/', verifyToken, getNotes);
router.get('/:id', verifyToken, getNoteById);
router.put('/:id', verifyToken, updateNote);
router.delete('/:id', verifyToken, deleteNote);

module.exports = router;