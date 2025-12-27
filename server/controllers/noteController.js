const { validationResult } = require('express-validator');
const Note = require('../models/Note');
const Notebook = require('../models/Notebook');
const Tag = require('../models/Tag');
// const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');

// Get all notes for user
const getNotes = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      notebook,
      tags,
      status,
      priority,
      sortBy = 'updatedAt',
      sortOrder = 'desc',
      isArchived = false,
      isFavorite
    } = req.query;

    const query = {
      author: req.user.id,
      isDeleted: false,
      isArchived: isArchived === 'true'
    };

    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by notebook
    if (notebook) {
      query.notebook = notebook;
    }

    // Filter by tags
    if (tags) {
      const tagIds = tags.split(',');
      query.tags = { $in: tagIds };
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by favorite
    if (isFavorite !== undefined) {
      query.isFavorite = isFavorite === 'true';
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const notes = await Note.find(query)
      .populate('notebook', 'title color')
      .populate('tags', 'name color')
      .populate('author', 'firstName lastName username avatar')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-content -history'); // Exclude heavy fields for list view

    const total = await Note.countDocuments(query);

    res.json({
      items: notes,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single note
const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    })
      .populate('notebook', 'title color')
      .populate('tags', 'name color')
      .populate('author', 'firstName lastName username avatar')
      .populate('collaborators.user', 'firstName lastName username avatar')
      .populate('comments.author', 'firstName lastName username avatar')
      .populate('comments.replies.author', 'firstName lastName username avatar');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Increment view count
    await note.incrementViewCount();

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create note
const createNote = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      content,
      contentType,
      notebook,
      tags,
      priority,
      status,
      isPublic,
      location,
      reminders
    } = req.body;

    // Verify notebook ownership if provided
    if (notebook) {
      const notebookDoc = await Notebook.findOne({
        _id: notebook,
        $or: [
          { owner: req.user.id },
          { 'collaborators.user': req.user.id }
        ]
      });

      if (!notebookDoc) {
        return res.status(403).json({ message: 'Access denied to notebook' });
      }
    }

    // Verify tag ownership if provided
    if (tags && tags.length > 0) {
      const userTags = await Tag.find({
        _id: { $in: tags },
        owner: req.user.id
      });

      if (userTags.length !== tags.length) {
        return res.status(403).json({ message: 'Invalid tags provided' });
      }
    }

    const note = new Note({
      title,
      content,
      contentType,
      author: req.user.id,
      notebook,
      tags,
      priority,
      status,
      isPublic,
      location,
      reminders
    });

    // Add to history
    note.addToHistory('created');

    await note.save();

    // Update tag usage
    if (tags && tags.length > 0) {
      await Tag.updateMany(
        { _id: { $in: tags } },
        { $inc: { 'usage.count': 1 }, $set: { 'usage.lastUsed': new Date() } }
      );
    }

    const populatedNote = await Note.findById(note._id)
      .populate('notebook', 'title color')
      .populate('tags', 'name color')
      .populate('author', 'firstName lastName username avatar');

    res.status(201).json({
      message: 'Note created successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update note
const updateNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const {
      title,
      content,
      contentType,
      notebook,
      tags,
      priority,
      status,
      isPublic,
      location,
      reminders,
      isFavorite,
      isPinned
    } = req.body;

    // Store old tags for usage update
    const oldTags = note.tags.map(tag => tag.toString());

    // Update fields
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (contentType !== undefined) note.contentType = contentType;
    if (notebook !== undefined) note.notebook = notebook;
    if (tags !== undefined) note.tags = tags;
    if (priority !== undefined) note.priority = priority;
    if (status !== undefined) note.status = status;
    if (isPublic !== undefined) note.isPublic = isPublic;
    if (location !== undefined) note.location = location;
    if (reminders !== undefined) note.reminders = reminders;
    if (isFavorite !== undefined) note.isFavorite = isFavorite;
    if (isPinned !== undefined) note.isPinned = isPinned;

    // Add to history
    note.addToHistory('updated');

    await note.save();

    // Update tag usage
    if (tags !== undefined) {
      const newTags = tags.map(tag => tag.toString());
      
      // Decrement old tags
      const removedTags = oldTags.filter(tag => !newTags.includes(tag));
      if (removedTags.length > 0) {
        await Tag.updateMany(
          { _id: { $in: removedTags } },
          { $inc: { 'usage.count': -1 } }
        );
      }

      // Increment new tags
      const addedTags = newTags.filter(tag => !oldTags.includes(tag));
      if (addedTags.length > 0) {
        await Tag.updateMany(
          { _id: { $in: addedTags } },
          { $inc: { 'usage.count': 1 }, $set: { 'usage.lastUsed': new Date() } }
        );
      }
    }

    const populatedNote = await Note.findById(note._id)
      .populate('notebook', 'title color')
      .populate('tags', 'name color')
      .populate('author', 'firstName lastName username avatar');

    res.json({
      message: 'Note updated successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete note (soft delete)
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.isDeleted = true;
    note.deletedAt = new Date();
    await note.save();

    // Update tag usage
    if (note.tags.length > 0) {
      await Tag.updateMany(
        { _id: { $in: note.tags } },
        { $inc: { 'usage.count': -1 } }
      );
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Restore note
const restoreNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: true
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found in trash' });
    }

    note.isDeleted = false;
    note.deletedAt = undefined;
    await note.save();

    // Update tag usage
    if (note.tags.length > 0) {
      await Tag.updateMany(
        { _id: { $in: note.tags } },
        { $inc: { 'usage.count': 1 }, $set: { 'usage.lastUsed': new Date() } }
      );
    }

    res.json({ message: 'Note restored successfully' });
  } catch (error) {
    console.error('Restore note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Permanently delete note
const permanentDeleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: true
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found in trash' });
    }

    // Delete attachments from cloudinary
    // if (note.attachments.length > 0) {
    //   for (const attachment of note.attachments) {
    //     if (attachment.cloudinaryId) {
    //       await deleteFromCloudinary(attachment.cloudinaryId);
    //     }
    //   }
    // }

    // Delete images from cloudinary
    // if (note.images.length > 0) {
    //   for (const image of note.images) {
    //     if (image.cloudinaryId) {
    //       await deleteFromCloudinary(image.cloudinaryId);
    //     }
    //   }
    // }

    await Note.findByIdAndDelete(note._id);

    res.json({ message: 'Note permanently deleted' });
  } catch (error) {
    console.error('Permanent delete note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Archive/Unarchive note
const toggleArchiveNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.isArchived = !note.isArchived;
    note.archivedAt = note.isArchived ? new Date() : undefined;
    await note.save();

    res.json({
      message: `Note ${note.isArchived ? 'archived' : 'unarchived'} successfully`,
      isArchived: note.isArchived
    });
  } catch (error) {
    console.error('Toggle archive note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Duplicate note
const duplicateNote = async (req, res) => {
  try {
    const originalNote = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    });

    if (!originalNote) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const duplicatedNote = new Note({
      title: `${originalNote.title} (Copy)`,
      content: originalNote.content,
      contentType: originalNote.contentType,
      author: req.user.id,
      notebook: originalNote.notebook,
      tags: originalNote.tags,
      priority: originalNote.priority,
      status: 'draft',
      location: originalNote.location
    });

    duplicatedNote.addToHistory('created');
    await duplicatedNote.save();

    // Update tag usage
    if (originalNote.tags.length > 0) {
      await Tag.updateMany(
        { _id: { $in: originalNote.tags } },
        { $inc: { 'usage.count': 1 }, $set: { 'usage.lastUsed': new Date() } }
      );
    }

    const populatedNote = await Note.findById(duplicatedNote._id)
      .populate('notebook', 'title color')
      .populate('tags', 'name color')
      .populate('author', 'firstName lastName username avatar');

    res.status(201).json({
      message: 'Note duplicated successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Duplicate note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get note history
const getNoteHistory = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      author: req.user.id,
      isDeleted: false
    })
      .populate('history.modifiedBy', 'firstName lastName username avatar')
      .select('history');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ history: note.history });
  } catch (error) {
    console.error('Get note history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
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
};