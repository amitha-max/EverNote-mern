const express = require('express');
const { body } = require('express-validator');
const {
  getNotebooks,
  getNotebook,
  createNotebook,
  updateNotebook,
  deleteNotebook,
  toggleArchiveNotebook
} = require('../controllers/notebookController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const notebookValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title is required and must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Please enter a valid hex color')
];

// Apply auth middleware to all routes
router.use(auth);

// Routes
router.get('/', getNotebooks);
router.get('/:id', getNotebook);
router.post('/', notebookValidation, createNotebook);
router.put('/:id', notebookValidation, updateNotebook);
router.delete('/:id', deleteNotebook);
router.patch('/:id/archive', toggleArchiveNotebook);

module.exports = router;