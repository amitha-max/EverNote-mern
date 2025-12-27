const { validationResult } = require('express-validator');
const Tag = require('../models/Tag');

// Get all tags for user
const getTags = async (req, res) => {
  try {
    const { search, popular = false } = req.query;

    const query = {
      owner: req.user.id,
      isArchived: false
    };

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    let tags;
    if (popular === 'true') {
      tags = await Tag.getPopularTags(req.user.id);
    } else {
      tags = await Tag.find(query)
        .populate('notesCount')
        .sort({ name: 1 });
    }

    res.json({ tags });
  } catch (error) {
    console.error('Get tags error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single tag
const getTag = async (req, res) => {
  try {
    const tag = await Tag.findOne({
      _id: req.params.id,
      owner: req.user.id
    }).populate('notesCount');

    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    res.json({ tag });
  } catch (error) {
    console.error('Get tag error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create tag
const createTag = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, color, description } = req.body;

    // Check if tag already exists for user
    const existingTag = await Tag.findOne({
      name: name.toLowerCase(),
      owner: req.user.id
    });

    if (existingTag) {
      return res.status(400).json({ message: 'Tag already exists' });
    }

    const tag = new Tag({
      name: name.toLowerCase(),
      color,
      description,
      owner: req.user.id
    });

    await tag.save();

    res.status(201).json({
      message: 'Tag created successfully',
      tag
    });
  } catch (error) {
    console.error('Create tag error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update tag
const updateTag = async (req, res) => {
  try {
    const tag = await Tag.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    const { name, color, description } = req.body;

    // Check if new name conflicts with existing tag
    if (name && name.toLowerCase() !== tag.name) {
      const existingTag = await Tag.findOne({
        name: name.toLowerCase(),
        owner: req.user.id,
        _id: { $ne: tag._id }
      });

      if (existingTag) {
        return res.status(400).json({ message: 'Tag name already exists' });
      }
    }

    if (name !== undefined) tag.name = name.toLowerCase();
    if (color !== undefined) tag.color = color;
    if (description !== undefined) tag.description = description;

    await tag.save();

    res.json({
      message: 'Tag updated successfully',
      tag
    });
  } catch (error) {
    console.error('Update tag error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete tag
const deleteTag = async (req, res) => {
  try {
    const tag = await Tag.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!tag) {
      return res.status(404).json({ message: 'Tag not found' });
    }

    await tag.remove();

    res.json({ message: 'Tag deleted successfully' });
  } catch (error) {
    console.error('Delete tag error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTags,
  getTag,
  createTag,
  updateTag,
  deleteTag
};