
const User = require('../models/User');
const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

// Get the authenticated user's skills
const getMySkills = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'skills.skill',
      'name category description'
    );

    res.status(200).json({
      success: true,
      results: user.skills.length,
      data: {
        skills: user.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Add a skill to the authenticated user's profile
const addMySkill = async (req, res, next) => {
  try {
    const { skillId, proficiency, isLearning } = req.body || {};

    const allowedFields = ['skillId', 'proficiency', 'isLearning'];

const unknownFields = Object.keys(req.body || {}).filter(
  (field) => !allowedFields.includes(field)
);

if (unknownFields.length > 0) {
  return next(new AppError('Request contains invalid fields', 400));
}

    if (!skillId) {
      return next(new AppError('Skill ID is required', 400));
    }

    if (
      proficiency !== undefined &&
      !['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(proficiency)
    ) {
      return next(new AppError('Invalid proficiency level', 400));
    }

    if (isLearning !== undefined && typeof isLearning !== 'boolean') {
      return next(new AppError('isLearning must be a boolean', 400));
    }

    const skill = await Skill.findOne({
      _id: skillId,
      isActive: true,
    });

    if (!skill) {
      return next(new AppError('Active skill not found', 404));
    }

    const user = await User.findById(req.user._id);

    const alreadyAdded = user.skills.some(
      (entry) => entry.skill.toString() === skillId
    );

    if (alreadyAdded) {
      return next(new AppError('This skill is already on your profile', 409));
    }

    user.skills.push({
      skill: skill._id,
      ...(proficiency !== undefined && { proficiency }),
      ...(isLearning !== undefined && { isLearning }),
    });

    await user.save();

    const updatedUser = await User.findById(user._id).populate(
      'skills.skill',
      'name category description'
    );

    res.status(201).json({
      success: true,
      message: 'Skill added to profile successfully',
      data: {
        skills: updatedUser.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update proficiency or learning status
const updateMySkill = async (req, res, next) => {
  try {
    const { proficiency, isLearning } = req.body || {};
    const suppliedFields = Object.keys(req.body || {});

    if (suppliedFields.length === 0) {
      return next(new AppError('Provide at least one field to update', 400));
    }

    const invalidFields = suppliedFields.filter(
      (field) => !['proficiency', 'isLearning'].includes(field)
    );

    if (invalidFields.length > 0) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    if (
      proficiency !== undefined &&
      !['Beginner', 'Intermediate', 'Advanced', 'Expert'].includes(proficiency)
    ) {
      return next(new AppError('Invalid proficiency level', 400));
    }

    if (isLearning !== undefined && typeof isLearning !== 'boolean') {
      return next(new AppError('isLearning must be a boolean', 400));
    }

    const user = await User.findById(req.user._id);

    const userSkill = user.skills.find(
      (entry) => entry.skill.toString() === req.params.skillId
    );

    if (!userSkill) {
      return next(new AppError('Skill not found on your profile', 404));
    }

    if (proficiency !== undefined) {
      userSkill.proficiency = proficiency;
    }

    if (isLearning !== undefined) {
      userSkill.isLearning = isLearning;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).populate(
      'skills.skill',
      'name category description'
    );

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: {
        skills: updatedUser.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Remove a skill from the authenticated user's profile
const removeMySkill = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    const skillIndex = user.skills.findIndex(
      (entry) => entry.skill.toString() === req.params.skillId
    );

    if (skillIndex === -1) {
      return next(new AppError('Skill not found on your profile', 404));
    }

    user.skills.splice(skillIndex, 1);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skill removed from profile successfully',
      data: {
        skills: user.skills,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMySkills,
  addMySkill,
  updateMySkill,
  removeMySkill,
};
