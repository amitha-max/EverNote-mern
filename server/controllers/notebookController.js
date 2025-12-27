const { validationResult } = require('express-validator');
const Notebook = require('../models/Notebook');
const Note = require('../models/Note');

// Get all notebooks for user
const getNotebooks = async (req, res) => {
  try {
    const { includeArchived = false } = req.query;

    const query = {
      $or: [
        { owner: req.user.id },
        { 'collaborators.user': req.user.id }
      ],
      isDeleted: false
    };

    if (!includeArchived) {
      query.isArchived = false;
    }

    const notebooks = await Notebook.find(query)
      .populate('owner', 'firstName lastName username avatar')
      .populate('collaborators.user', 'firstName lastName username avatar')
      .populate('tags', 'name color')
      .populate('notesCount')
      .sort({ position: 1, createdAt: -1 });

    res.json({ notebooks });
  } catch (error) {
    console.error('Get notebooks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single notebook
const getNotebook = async (req, res) => {
  try {
    const notebook = await Notebook.findOne({
      _id: req.params.id,
      $or: [
        { owner: req.user.id },
        { 'collaborators.user': req.user.id }
      ],
      isDeleted: false
    })
      .populate('owner', 'firstName lastName username avatar')
      .populate('collaborators.user', 'firstName lastName username avatar')
      .populate('tags', 'name color')
      .populate('notesCount');

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    res.json({ notebook });
  } catch (error) {
    console.error('Get notebook error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create notebook
const createNotebook = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, color, icon, tags } = req.body;

    const notebook = new Notebook({
      title,
      description,
      color,
      icon,
      owner: req.user.id,
      tags
    });

    await notebook.save();

    const populatedNotebook = await Notebook.findById(notebook._id)
      .populate('owner', 'firstName lastName username avatar')
      .populate('tags', 'name color')
      .populate('notesCount');

    res.status(201).json({
      message: 'Notebook created successfully',
      notebook: populatedNotebook
    });
  } catch (error) {
    console.error('Create notebook error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update notebook
const updateNotebook = async (req, res) => {
  try {
    const notebook = await Notebook.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found or access denied' });
    }

    const { title, description, color, icon, tags, settings } = req.body;

    if (title !== undefined) notebook.title = title;
    if (description !== undefined) notebook.description = description;
    if (color !== undefined) notebook.color = color;
    if (icon !== undefined) notebook.icon = icon;
    if (tags !== undefined) notebook.tags = tags;
    if (settings !== undefined) {
      notebook.settings = { ...notebook.settings, ...settings };
    }

    await notebook.save();

    const populatedNotebook = await Notebook.findById(notebook._id)
      .populate('owner', 'firstName lastName username avatar')
      .populate('collaborators.user', 'firstName lastName username avatar')
      .populate('tags', 'name color')
      .populate('notesCount');

    res.json({
      message: 'Notebook updated successfully',
      notebook: populatedNotebook
    });
  } catch (error) {
    console.error('Update notebook error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete notebook
const deleteNotebook = async (req, res) => {
  try {
    const notebook = await Notebook.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found or access denied' });
    }

    notebook.isDeleted = true;
    notebook.deletedAt = new Date();
    await notebook.save();

    // Move notes to no notebook
    await Note.updateMany(
      { notebook: notebook._id },
      { $unset: { notebook: 1 } }
    );

    res.json({ message: 'Notebook deleted successfully' });
  } catch (error) {
    console.error('Delete notebook error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Archive/Unarchive notebook
const toggleArchiveNotebook = async (req, res) => {
  try {
    const notebook = await Notebook.findOne({
      _id: req.params.id,
      owner: req.user.id,
      isDeleted: false
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found or access denied' });
    }

    notebook.isArchived = !notebook.isArchived;
    notebook.archivedAt = notebook.isArchived ? new Date() : undefined;
    await notebook.save();

    res.json({
      message: `Notebook ${notebook.isArchived ? 'archived' : 'unarchived'} successfully`,
      isArchived: notebook.isArchived
    });
  } catch (error) {
    console.error('Toggle archive notebook error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getNotebooks,
  getNotebook,
  createNotebook,
  updateNotebook,
  deleteNotebook,
  toggleArchiveNotebook
};