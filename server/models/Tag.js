const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tag name is required'],
    trim: true,
    maxlength: [50, 'Tag name cannot exceed 50 characters'],
    lowercase: true
  },
  color: {
    type: String,
    default: '#6B7280',
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please enter a valid hex color']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters'],
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isSystem: {
    type: Boolean,
    default: false
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  usage: {
    count: {
      type: Number,
      default: 0
    },
    lastUsed: Date
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  position: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure unique tags per user
tagSchema.index({ name: 1, owner: 1 }, { unique: true });
tagSchema.index({ owner: 1, createdAt: -1 });
tagSchema.index({ parent: 1 });

// Virtual for notes count
tagSchema.virtual('notesCount', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'tags',
  count: true
});

// Virtual for full path (for nested tags)
tagSchema.virtual('fullPath').get(function() {
  // This would need to be populated with parent data
  return this.name;
});

// Method to increment usage
tagSchema.methods.incrementUsage = function() {
  this.usage.count += 1;
  this.usage.lastUsed = new Date();
  return this.save();
};

// Method to decrement usage
tagSchema.methods.decrementUsage = function() {
  if (this.usage.count > 0) {
    this.usage.count -= 1;
  }
  return this.save();
};

// Static method to get popular tags
tagSchema.statics.getPopularTags = function(userId, limit = 10) {
  return this.find({ owner: userId, isArchived: false })
    .sort({ 'usage.count': -1, 'usage.lastUsed': -1 })
    .limit(limit);
};

// Pre-remove middleware to handle references
tagSchema.pre('remove', async function(next) {
  try {
    // Remove tag from all notes
    await this.model('Note').updateMany(
      { tags: this._id },
      { $pull: { tags: this._id } }
    );
    
    // Remove from notebooks
    await this.model('Notebook').updateMany(
      { tags: this._id },
      { $pull: { tags: this._id } }
    );
    
    // Handle child tags
    if (this.children.length > 0) {
      await this.model('Tag').updateMany(
        { _id: { $in: this.children } },
        { $unset: { parent: 1 } }
      );
    }
    
    // Update parent tag
    if (this.parent) {
      await this.model('Tag').updateOne(
        { _id: this.parent },
        { $pull: { children: this._id } }
      );
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('Tag', tagSchema);