const express = require('express');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

// Get user dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const Note = require('../models/Note');
    const Notebook = require('../models/Notebook');
    const Tag = require('../models/Tag');

    const [notesCount, notebooksCount, tagsCount, recentNotes] = await Promise.all([
      Note.countDocuments({ author: req.user.id, isDeleted: false }),
      Notebook.countDocuments({ owner: req.user.id, isDeleted: false }),
      Tag.countDocuments({ owner: req.user.id, isArchived: false }),
      Note.find({ author: req.user.id, isDeleted: false })
        .populate('notebook', 'title color')
        .populate('tags', 'name color')
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('title excerpt updatedAt isFavorite isPinned')
    ]);

    res.json({
      stats: {
        notesCount,
        notebooksCount,
        tagsCount,
        recentNotes
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;