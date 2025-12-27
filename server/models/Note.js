const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    default: ''
  },
  contentType: {
    type: String,
    enum: ['text', 'markdown', 'html'],
    default: 'html'
  },
  excerpt: {
    type: String,
    maxlength: [300, 'Excerpt cannot exceed 300 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notebook: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notebook'
  },
  tags: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  attachments: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    url: String,
    cloudinaryId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  images: [{
    url: String,
    cloudinaryId: String,
    caption: String,
    alt: String,
    width: Number,
    height: Number
  }],
  links: [{
    url: String,
    title: String,
    description: String,
    image: String,
    domain: String
  }],
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number] // [longitude, latitude]
    },
    address: String,
    placeName: String
  },
  reminders: [{
    date: Date,
    type: {
      type: String,
      enum: ['notification', 'email'],
      default: 'notification'
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  shareSettings: {
    allowComments: {
      type: Boolean,
      default: false
    },
    allowDownload: {
      type: Boolean,
      default: false
    },
    shareLink: String,
    password: String,
    expiresAt: Date
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor'],
      default: 'viewer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    isResolved: {
      type: Boolean,
      default: false
    },
    replies: [{
      author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      content: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  }],
  version: {
    type: Number,
    default: 1
  },
  history: [{
    version: Number,
    content: String,
    title: String,
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    changeType: {
      type: String,
      enum: ['created', 'updated', 'restored'],
      default: 'updated'
    }
  }],
  template: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template'
  },
  encryption: {
    isEncrypted: {
      type: Boolean,
      default: false
    },
    encryptedContent: String,
    salt: String
  },
  metadata: {
    wordCount: {
      type: Number,
      default: 0
    },
    readingTime: {
      type: Number,
      default: 0
    },
    language: {
      type: String,
      default: 'en'
    },
    source: {
      type: String,
      enum: ['web', 'mobile', 'desktop', 'api', 'import'],
      default: 'web'
    },
    sourceUrl: String
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  isPinned: {
    type: Boolean,
    default: false
  },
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
  lastViewedAt: Date,
  viewCount: {
    type: Number,
    default: 0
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

// Indexes for better performance
noteSchema.index({ author: 1, createdAt: -1 });
noteSchema.index({ notebook: 1, createdAt: -1 });
noteSchema.index({ tags: 1 });
noteSchema.index({ isDeleted: 1, isArchived: 1 });
noteSchema.index({ title: 'text', content: 'text' });
noteSchema.index({ 'location.coordinates': '2dsphere' });

// Virtual for formatted creation date
noteSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Pre-save middleware to update excerpt and metadata
noteSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    // Generate excerpt from content
    const textContent = this.content.replace(/<[^>]*>/g, ''); // Strip HTML
    this.excerpt = textContent.substring(0, 300);
    
    // Calculate word count and reading time
    const words = textContent.split(/\s+/).filter(word => word.length > 0);
    this.metadata.wordCount = words.length;
    this.metadata.readingTime = Math.ceil(words.length / 200); // 200 words per minute
    
    // Increment version
    if (!this.isNew) {
      this.version += 1;
    }
  }
  next();
});

// Method to add to history
noteSchema.methods.addToHistory = function(changeType = 'updated') {
  this.history.push({
    version: this.version,
    content: this.content,
    title: this.title,
    modifiedBy: this.author,
    changeType
  });
  
  // Keep only last 10 versions
  if (this.history.length > 10) {
    this.history = this.history.slice(-10);
  }
};

// Method to increment view count
noteSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  this.lastViewedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Note', noteSchema);