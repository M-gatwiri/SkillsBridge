const mongoose = require('mongoose');

const learningResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },

    description: {
      type: String,
      required: [true, 'Resource description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    url: {
      type: String,
      required: [true, 'Resource URL is required'],
      trim: true,
      validate: {
        validator: (value) => {
          try {
            const parsedUrl = new URL(value);
            return ['http:', 'https:'].includes(parsedUrl.protocol);
          } catch {
            return false;
          }
        },
        message: 'Please provide a valid HTTP or HTTPS URL',
      },
    },

    provider: {
      type: String,
      trim: true,
      maxlength: [100, 'Provider cannot exceed 100 characters'],
      default: '',
    },

    type: {
      type: String,
      required: [true, 'Resource type is required'],
      enum: ['Course', 'Tutorial', 'Article', 'Video', 'Documentation'],
    },

    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },

    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
      },
    ],

    isFree: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const LearningResource = mongoose.model(
  'LearningResource',
  learningResourceSchema
);

module.exports = LearningResource;
