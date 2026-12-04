const mongoose = require('mongoose');

const careerPathSkillSchema = new mongoose.Schema(
  {
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    importance: {
      type: String,
      enum: ['Required', 'Recommended'],
      default: 'Required',
    },
  },
  {
    _id: false,
  }
);

const careerPathSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Career path name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Career path name must be at least 2 characters'],
      maxlength: [100, 'Career path name cannot exceed 100 characters'],
    },

    description: {
      type: String,
      required: [true, 'Career path description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    category: {
      type: String,
      required: [true, 'Career path category is required'],
      trim: true,
      maxlength: [60, 'Category cannot exceed 60 characters'],
    },

    experienceLevel: {
      type: String,
      enum: ['Entry Level', 'Mid Level', 'Senior Level'],
      default: 'Entry Level',
    },

    requiredSkills: {
      type: [careerPathSkillSchema],
      default: [],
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

const CareerPath = mongoose.model('CareerPath', careerPathSchema);

module.exports = CareerPath;
