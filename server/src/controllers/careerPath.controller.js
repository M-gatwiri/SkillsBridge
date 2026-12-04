const mongoose = require('mongoose');
const CareerPath = require('../models/CareerPath');
const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

const EXPERIENCE_LEVELS = [
  'Entry Level',
  'Mid Level',
  'Senior Level',
];

const SKILL_IMPORTANCE = ['Required', 'Recommended'];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Validate and prepare skill references for a career path.
const validateRequiredSkills = async (requiredSkills) => {
  if (!Array.isArray(requiredSkills)) {
    throw new AppError('Required skills must be an array', 400);
  }

  const preparedSkills = [];
  const skillIds = new Set();

  for (const entry of requiredSkills) {
    if (
      !entry ||
      typeof entry !== 'object' ||
      Array.isArray(entry)
    ) {
      throw new AppError('Each required skill must be an object', 400);
    }

    const allowedFields = ['skillId', 'importance'];

    if (
      Object.keys(entry).some(
        (field) => !allowedFields.includes(field)
      )
    ) {
      throw new AppError('Required skill contains invalid fields', 400);
    }

    const { skillId, importance = 'Required' } = entry;

    if (
      typeof skillId !== 'string' ||
      !/^[a-f\d]{24}$/i.test(skillId)
    ) {
      throw new AppError('A valid skill ID is required', 400);
    }

    if (!SKILL_IMPORTANCE.includes(importance)) {
      throw new AppError('Invalid skill importance', 400);
    }

    const normalizedId = skillId.toLowerCase();

    if (skillIds.has(normalizedId)) {
      throw new AppError('Duplicate skills are not allowed', 400);
    }

    skillIds.add(normalizedId);

    preparedSkills.push({
      skill: new mongoose.Types.ObjectId(skillId),
      importance,
    });
  }

  if (preparedSkills.length > 0) {
    const activeSkills = await Skill.find({
      _id: { $in: preparedSkills.map((entry) => entry.skill) },
      isActive: true,
    }).select('_id');

    if (activeSkills.length !== preparedSkills.length) {
      throw new AppError(
        'One or more skills do not exist or are inactive',
        400
      );
    }
  }

  return preparedSkills;
};

// Get all career paths.
const getCareerPaths = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.isActive = true;
    }

    if (req.query.category !== undefined) {
      if (typeof req.query.category !== 'string') {
        return next(new AppError('Category must be a string', 400));
      }

      const category = req.query.category.trim();

      if (category) {
        filter.category = category;
      }
    }

    if (req.query.search !== undefined) {
      if (typeof req.query.search !== 'string') {
        return next(new AppError('Search term must be a string', 400));
      }

      const search = req.query.search.trim();

      if (search) {
        filter.name = {
          $regex: escapeRegex(search),
          $options: 'i',
        };
      }
    }

    if (req.query.experienceLevel !== undefined) {
      if (
        typeof req.query.experienceLevel !== 'string' ||
        !EXPERIENCE_LEVELS.includes(req.query.experienceLevel)
      ) {
        return next(new AppError('Invalid experience level', 400));
      }

      filter.experienceLevel = req.query.experienceLevel;
    }

    const careerPaths = await CareerPath.find(filter)
      .populate('requiredSkills.skill', 'name category description')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      results: careerPaths.length,
      data: { careerPaths },
    });
  } catch (error) {
    next(error);
  }
};

// Get a single career path.
const getCareerPath = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };

    if (req.user.role !== 'admin') {
      filter.isActive = true;
    }

    const careerPath = await CareerPath.findOne(filter).populate(
      'requiredSkills.skill',
      'name category description'
    );

    if (!careerPath) {
      return next(new AppError('Career path not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { careerPath },
    });
  } catch (error) {
    next(error);
  }
};

// Create a career path (admin only).
const createCareerPath = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'category',
      'experienceLevel',
      'requiredSkills',
    ];

    const body = req.body || {};

    const unknownFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const { name, description, category, experienceLevel } = body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      typeof category !== 'string' ||
      !category.trim()
    ) {
      return next(
        new AppError(
          'Career path name, description and category are required',
          400
        )
      );
    }

    if (
      experienceLevel !== undefined &&
      !EXPERIENCE_LEVELS.includes(experienceLevel)
    ) {
      return next(new AppError('Invalid experience level', 400));
    }

    const requiredSkills = await validateRequiredSkills(
      body.requiredSkills === undefined ? [] : body.requiredSkills
    );

    const careerPath = await CareerPath.create({
      name: name.trim(),
      description: description.trim(),
      category: category.trim(),
      ...(experienceLevel !== undefined && { experienceLevel }),
      requiredSkills,
      createdBy: req.user._id,
    });

    await careerPath.populate(
      'requiredSkills.skill',
      'name category description'
    );

    res.status(201).json({
      success: true,
      message: 'Career path created successfully',
      data: { careerPath },
    });
  } catch (error) {
    next(error);
  }
};

// Update a career path (admin only).
const updateCareerPath = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'category',
      'experienceLevel',
      'requiredSkills',
    ];

    const body = req.body || {};
    const suppliedFields = Object.keys(body);

    if (suppliedFields.length === 0) {
      return next(new AppError('No career path fields provided', 400));
    }

    const unknownFields = suppliedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const updates = {};

    for (const field of ['name', 'description', 'category']) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== 'string') {
          return next(new AppError(`${field} must be a string`, 400));
        }

        updates[field] = body[field].trim();

        if (!updates[field]) {
          return next(new AppError(`${field} cannot be empty`, 400));
        }
      }
    }

    if (body.experienceLevel !== undefined) {
      if (!EXPERIENCE_LEVELS.includes(body.experienceLevel)) {
        return next(new AppError('Invalid experience level', 400));
      }

      updates.experienceLevel = body.experienceLevel;
    }

    if (body.requiredSkills !== undefined) {
      updates.requiredSkills = await validateRequiredSkills(
        body.requiredSkills
      );
    }

    const careerPath = await CareerPath.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate('requiredSkills.skill', 'name category description');

    if (!careerPath) {
      return next(new AppError('Career path not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Career path updated successfully',
      data: { careerPath },
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate a career path (admin only).
const deactivateCareerPath = async (req, res, next) => {
  try {
    const careerPath = await CareerPath.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true, runValidators: true }
    );

    if (!careerPath) {
      return next(new AppError('Career path not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Career path deactivated successfully',
      data: { careerPath },
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate a career path (admin only).
const activateCareerPath = async (req, res, next) => {
  try {
    const careerPath = await CareerPath.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true, runValidators: true }
    );

    if (!careerPath) {
      return next(new AppError('Career path not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Career path activated successfully',
      data: { careerPath },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCareerPaths,
  getCareerPath,
  createCareerPath,
  updateCareerPath,
  deactivateCareerPath,
  activateCareerPath,
};
