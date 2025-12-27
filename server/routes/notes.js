const express = require('express');
const { body } = require('express-validator');
const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  restoreNote,
  permanentDeleteNote,
  toggleArchiveNote,
  duplicateNote,
  getNoteHistory
} = require('../controllers/noteController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const noteValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title is required and must be less than 200 characters'),
  body('content')
    .optional()
    .isLength({ max: 1000000 })
    .withMessage('Content is too long'),
  body('contentType')
    .optional()
    .isIn(['text', 'markdown', 'html'])
    .withMessage('Invalid content type'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Invalid status')
];

const updateNoteValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be less than 200 characters'),
  body('content')
    .optional()
    .isLength({ max: 1000000 })
    .withMessage('Content is too long'),
  body('contentType')
    .optional()
    .isIn(['text', 'markdown', 'html'])
    .withMessage('Invalid content type'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Invalid status')
];

// Apply auth middleware to all routes
router.use(auth);

// Routes
router.get('/', getNotes);
router.get('/:id', getNote);
router.post('/', noteValidation, createNote);
router.put('/:id', updateNoteValidation, updateNote);
router.delete('/:id', deleteNote);
router.post('/:id/restore', restoreNote);
router.delete('/:id/permanent', permanentDeleteNote);
router.patch('/:id/archive', toggleArchiveNote);
router.post('/:id/duplicate', duplicateNote);
router.get('/:id/history', getNoteHistory);

module.exports = router;