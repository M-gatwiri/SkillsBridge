const mongoose = require('mongoose');
const LearningResource = require('../models/LearningResource');
const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

const RESOURCE_TYPES = [
  'Course',
  'Tutorial',
  'Article',
  'Video',
  'Documentation',
];

const RESOURCE_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Validate skill IDs and ensure every linked skill is active.
const validateSkills = async (skills) => {
  if (!Array.isArray(skills)) {
    throw new AppError('Skills must be an array', 400);
  }

  const normalizedIds = skills.map((skillId) => {
    if (
      typeof skillId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(skillId)
    ) {
      throw new AppError('Each skill must have a valid ID', 400);
    }

    return skillId.toLowerCase();
  });

  if (new Set(normalizedIds).size !== normalizedIds.length) {
    throw new AppError('Duplicate skills are not allowed', 400);
  }

  if (normalizedIds.length === 0) {
    return [];
  }

  const activeSkills = await Skill.find({
    _id: { $in: normalizedIds },
    isActive: true,
  }).select('_id');

  if (activeSkills.length !== normalizedIds.length) {
    throw new AppError(
      'One or more skills do not exist or are inactive',
      400
    );
  }

  return normalizedIds.map(
    (skillId) => new mongoose.Types.ObjectId(skillId)
  );
};

// Get all learning resources.
const getLearningResources = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.isActive = true;
    }

    if (req.query.type !== undefined) {
      if (
        typeof req.query.type !== 'string' ||
        !RESOURCE_TYPES.includes(req.query.type)
      ) {
        return next(new AppError('Invalid resource type', 400));
      }

      filter.type = req.query.type;
    }

    if (req.query.level !== undefined) {
      if (
        typeof req.query.level !== 'string' ||
        !RESOURCE_LEVELS.includes(req.query.level)
      ) {
        return next(new AppError('Invalid resource level', 400));
      }

      filter.level = req.query.level;
    }

    if (req.query.skillId !== undefined) {
      if (
        typeof req.query.skillId !== 'string' ||
        !/^[a-f\d]{24}$/i.test(req.query.skillId)
      ) {
        return next(new AppError('Invalid skill ID', 400));
      }

      filter.skills = new mongoose.Types.ObjectId(req.query.skillId);
    }

    if (req.query.search !== undefined) {
      if (typeof req.query.search !== 'string') {
        return next(new AppError('Search term must be a string', 400));
      }

      const search = req.query.search.trim();

      if (search) {
        const searchRegex = {
          $regex: escapeRegex(search),
          $options: 'i',
        };

        filter.$or = [
          { title: searchRegex },
          { description: searchRegex },
          { provider: searchRegex },
        ];
      }
    }

    const resources = await LearningResource.find(filter)
      .populate('skills', 'name category description')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: resources.length,
      data: { resources },
    });
  } catch (error) {
    next(error);
  }
};

// Get a single learning resource.
const getLearningResource = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };

    if (req.user.role !== 'admin') {
      filter.isActive = true;
    }

    const resource = await LearningResource.findOne(filter).populate(
      'skills',
      'name category description'
    );

    if (!resource) {
      return next(new AppError('Learning resource not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { resource },
    });
  } catch (error) {
    next(error);
  }
};

// Create a learning resource (admin only).
const createLearningResource = async (req, res, next) => {
  try {
    const allowedFields = [
      'title',
      'description',
      'url',
      'provider',
      'type',
      'level',
      'skills',
      'isFree',
    ];

    const body = req.body || {};

    if (
      Object.keys(body).some(
        (field) => !allowedFields.includes(field)
      )
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const {
      title,
      description,
      url,
      provider,
      type,
      level,
      isFree,
    } = body;

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      typeof url !== 'string' ||
      !url.trim() ||
      typeof type !== 'string' ||
      !RESOURCE_TYPES.includes(type)
    ) {
      return next(
        new AppError(
          'Title, description, URL and a valid resource type are required',
          400
        )
      );
    }

    if (
      provider !== undefined &&
      typeof provider !== 'string'
    ) {
      return next(new AppError('Provider must be a string', 400));
    }

    if (
      level !== undefined &&
      !RESOURCE_LEVELS.includes(level)
    ) {
      return next(new AppError('Invalid resource level', 400));
    }

    if (
      isFree !== undefined &&
      typeof isFree !== 'boolean'
    ) {
      return next(new AppError('isFree must be a boolean', 400));
    }

    const skills = await validateSkills(
      body.skills === undefined ? [] : body.skills
    );

    const resource = await LearningResource.create({
      title: title.trim(),
      description: description.trim(),
      url: url.trim(),
      provider: provider === undefined ? '' : provider.trim(),
      type,
      ...(level !== undefined && { level }),
      skills,
      ...(isFree !== undefined && { isFree }),
      createdBy: req.user._id,
    });

    await resource.populate('skills', 'name category description');

    res.status(201).json({
      success: true,
      message: 'Learning resource created successfully',
      data: { resource },
    });
  } catch (error) {
    next(error);
  }
};

// Update a learning resource (admin only).
const updateLearningResource = async (req, res, next) => {
  try {
    const allowedFields = [
      'title',
      'description',
      'url',
      'provider',
      'type',
      'level',
      'skills',
      'isFree',
    ];

    const body = req.body || {};
    const suppliedFields = Object.keys(body);

    if (suppliedFields.length === 0) {
      return next(new AppError('No resource fields provided', 400));
    }

    if (
      suppliedFields.some(
        (field) => !allowedFields.includes(field)
      )
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const updates = {};

    for (const field of [
      'title',
      'description',
      'url',
      'provider',
    ]) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== 'string') {
          return next(new AppError(`${field} must be a string`, 400));
        }

        updates[field] = body[field].trim();

        if (
          ['title', 'description', 'url'].includes(field) &&
          !updates[field]
        ) {
          return next(new AppError(`${field} cannot be empty`, 400));
        }
      }
    }

    if (body.type !== undefined) {
      if (!RESOURCE_TYPES.includes(body.type)) {
        return next(new AppError('Invalid resource type', 400));
      }

      updates.type = body.type;
    }

    if (body.level !== undefined) {
      if (!RESOURCE_LEVELS.includes(body.level)) {
        return next(new AppError('Invalid resource level', 400));
      }

      updates.level = body.level;
    }

    if (body.isFree !== undefined) {
      if (typeof body.isFree !== 'boolean') {
        return next(new AppError('isFree must be a boolean', 400));
      }

      updates.isFree = body.isFree;
    }

    if (body.skills !== undefined) {
      updates.skills = await validateSkills(body.skills);
    }

    const resource = await LearningResource.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate('skills', 'name category description');

    if (!resource) {
      return next(new AppError('Learning resource not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Learning resource updated successfully',
      data: { resource },
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate a learning resource (admin only).
const deactivateLearningResource = async (req, res, next) => {
  try {
    const resource = await LearningResource.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true, runValidators: true }
    );

    if (!resource) {
      return next(new AppError('Learning resource not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Learning resource deactivated successfully',
      data: { resource },
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate a learning resource (admin only).
const activateLearningResource = async (req, res, next) => {
  try {
    const resource = await LearningResource.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true, runValidators: true }
    );

    if (!resource) {
      return next(new AppError('Learning resource not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Learning resource activated successfully',
      data: { resource },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLearningResources,
  getLearningResource,
  createLearningResource,
  updateLearningResource,
  deactivateLearningResource,
  activateLearningResource,
};
