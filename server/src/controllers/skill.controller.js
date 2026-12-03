
const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

// Escape special regex characters so search input is treated as plain text.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Get all skills
const getSkills = async (req, res, next) => {
  try {
    const filter = {};

    // Non-admin users can only see active skills.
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

    const skills = await Skill.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      results: skills.length,
      data: { skills },
    });
  } catch (error) {
    next(error);
  }
};

// Get a single skill
const getSkill = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };

    if (req.user.role !== 'admin') {
      filter.isActive = true;
    }

    const skill = await Skill.findOne(filter);

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { skill },
    });
  } catch (error) {
    next(error);
  }
};

// Create a skill (admin only)
const createSkill = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'category'];
    const unknownFields = Object.keys(req.body || {}).filter(
      (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const { name, description, category } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof category !== 'string' ||
      !category.trim()
    ) {
      return next(
        new AppError('Skill name and category are required', 400)
      );
    }

    if (description !== undefined && typeof description !== 'string') {
      return next(new AppError('Description must be a string', 400));
    }

    const skill = await Skill.create({
      name: name.trim(),
      description: description === undefined ? '' : description.trim(),
      category: category.trim(),
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: { skill },
    });
  } catch (error) {
    next(error);
  }
};

// Update a skill (admin only)
const updateSkill = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'category'];
    const body = req.body || {};
    const suppliedFields = Object.keys(body);

    if (suppliedFields.length === 0) {
      return next(new AppError('No valid skill fields provided', 400));
    }

    const unknownFields = suppliedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (unknownFields.length > 0) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const updates = {};

    for (const field of suppliedFields) {
      if (typeof body[field] !== 'string') {
        return next(
          new AppError(`${field} must be a string`, 400)
        );
      }

      updates[field] = body[field].trim();

      if (
        (field === 'name' || field === 'category') &&
        !updates[field]
      ) {
        return next(
          new AppError(`${field} cannot be empty`, 400)
        );
      }
    }

    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: { skill },
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate a skill (admin only)
const deactivateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Skill deactivated successfully',
      data: { skill },
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate a skill (admin only)
const activateSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return next(new AppError('Skill not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Skill activated successfully',
      data: { skill },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkills,
  getSkill,
  createSkill,
  updateSkill,
  deactivateSkill,
  activateSkill,
};
