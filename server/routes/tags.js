const express = require('express');
const { body } = require('express-validator');
const {
  getTags,
  getTag,
  createTag,
  updateTag,
  deleteTag
} = require('../controllers/tagController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const tagValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Tag name is required and must be less than 50 characters')
    .matches(/^[a-zA-Z0-9\s\-_]+$/)
    .withMessage('Tag name can only contain letters, numbers, spaces, hyphens, and underscores'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Please enter a valid hex color'),
  body('description')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Description must be less than 200 characters')
];

// Apply auth middleware to all routes
router.use(auth);

// Routes
router.get('/', getTags);
router.get('/:id', getTag);
router.post('/', tagValidation, createTag);
router.put('/:id', tagValidation, updateTag);
router.delete('/:id', deleteTag);

module.exports = router;