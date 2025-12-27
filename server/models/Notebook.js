const mongoose = require('mongoose');

const notebookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notebook title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  color: {
    type: String,
    default: '#3B82F6',
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please enter a valid hex color']
  },
  icon: {
    type: String,
    default: 'book'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor', 'admin'],
      default: 'viewer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isShared: {
    type: Boolean,
    default: false
  },
  shareSettings: {
    isPublic: {
      type: Boolean,
      default: false
    },
    allowComments: {
      type: Boolean,
      default: false
    },
    shareLink: String,
    password: String
  },
  settings: {
    defaultNoteTemplate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Template'
    },
    autoSort: {
      type: String,
      enum: ['created', 'updated', 'title', 'manual'],
      default: 'updated'
    },
    viewMode: {
      type: String,
      enum: ['list', 'grid', 'card'],
      default: 'list'
    }
  },
  tags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  isArchived: {
    type: Boolean,
    default: false
  },
  archivedAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  position: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for notes count
notebookSchema.virtual('notesCount', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'notebook',
  count: true
});

// Virtual for notes
notebookSchema.virtual('notes', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'notebook'
});

// Index for better performance
notebookSchema.index({ owner: 1, createdAt: -1 });
notebookSchema.index({ 'collaborators.user': 1 });
notebookSchema.index({ isDeleted: 1, isArchived: 1 });

// Pre-remove middleware to handle notes
notebookSchema.pre('remove', async function(next) {
  try {
    await this.model('Note').updateMany(
      { notebook: this._id },
      { $unset: { notebook: 1 } }
    );
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('Notebook', notebookSchema);