const mongoose = require('mongoose');

const Opportunity = require('../models/Opportunity');
const Skill = require('../models/Skill');
const AppError = require('../utils/AppError');

const OPPORTUNITY_TYPES = [
  'Job',
  'Internship',
  'Volunteer',
  'Apprenticeship',
];

const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

const EXPERIENCE_LEVELS = [
  'Entry Level',
  'Mid Level',
  'Senior Level',
];

const OPPORTUNITY_STATUSES = ['Draft', 'Published', 'Closed'];

const ALLOWED_FIELDS = [
  'title',
  'description',
  'organization',
  'type',
  'location',
  'workMode',
  'experienceLevel',
  'requiredSkills',
  'applicationDeadline',
  'status',
];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidId = (value) =>
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

const validateSkills = async (skills) => {
  if (!Array.isArray(skills)) {
    throw new AppError('Required skills must be an array', 400);
  }

  const normalizedIds = skills.map((skillId) => {
    if (!isValidId(skillId)) {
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

const validateDeadline = (value) => {
  const deadline = new Date(value);

  if (
    value === undefined ||
    value === null ||
    value === '' ||
    Number.isNaN(deadline.getTime()) ||
    deadline <= new Date()
  ) {
    throw new AppError(
      'Application deadline must be a valid future date',
      400
    );
  }

  return deadline;
};

// Get opportunities with search and filters.
const getOpportunities = async (req, res, next) => {
  try {
    const filter = {};

    if (req.user.role !== 'admin') {
      filter.status = 'Published';
      filter.applicationDeadline = { $gt: new Date() };
    } else if (req.query.status !== undefined) {
      if (
        typeof req.query.status !== 'string' ||
        !OPPORTUNITY_STATUSES.includes(req.query.status)
      ) {
        return next(new AppError('Invalid opportunity status', 400));
      }

      filter.status = req.query.status;
    }

    const filters = [
      {
        query: 'type',
        values: OPPORTUNITY_TYPES,
        message: 'Invalid opportunity type',
      },
      {
        query: 'workMode',
        values: WORK_MODES,
        message: 'Invalid work mode',
      },
      {
        query: 'experienceLevel',
        values: EXPERIENCE_LEVELS,
        message: 'Invalid experience level',
      },
    ];

    for (const item of filters) {
      if (req.query[item.query] !== undefined) {
        const value = req.query[item.query];

        if (
          typeof value !== 'string' ||
          !item.values.includes(value)
        ) {
          return next(new AppError(item.message, 400));
        }

        filter[item.query] = value;
      }
    }

    if (req.query.skillId !== undefined) {
      if (!isValidId(req.query.skillId)) {
        return next(new AppError('Invalid skill ID', 400));
      }

      filter.requiredSkills = new mongoose.Types.ObjectId(
        req.query.skillId
      );
    }

    if (req.query.location !== undefined) {
      if (typeof req.query.location !== 'string') {
        return next(new AppError('Location must be a string', 400));
      }

      const location = req.query.location.trim();

      if (location) {
        filter.location = {
          $regex: escapeRegex(location),
          $options: 'i',
        };
      }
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
          { organization: searchRegex },
        ];
      }
    }

    const opportunities = await Opportunity.find(filter)
      .populate('requiredSkills', 'name category description')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: opportunities.length,
      data: { opportunities },
    });
  } catch (error) {
    next(error);
  }
};

// Get one opportunity.
const getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('requiredSkills', 'name category description')
      .populate('createdBy', 'name');

    if (!opportunity) {
      return next(new AppError('Opportunity not found', 404));
    }

    if (
      req.user.role !== 'admin' &&
      (opportunity.status !== 'Published' ||
        opportunity.applicationDeadline <= new Date())
    ) {
      return next(new AppError('Opportunity not found', 404));
    }

    res.status(200).json({
      success: true,
      data: { opportunity },
    });
  } catch (error) {
    next(error);
  }
};

// Create an opportunity (admin only).
const createOpportunity = async (req, res, next) => {
  try {
    const body = req.body || {};

    if (
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).some((field) => !ALLOWED_FIELDS.includes(field))
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    for (const field of ['title', 'description', 'organization', 'type']) {
      if (typeof body[field] !== 'string' || !body[field].trim()) {
        return next(
          new AppError(`${field} is required and must be a string`, 400)
        );
      }
    }

    if (!OPPORTUNITY_TYPES.includes(body.type)) {
      return next(new AppError('Invalid opportunity type', 400));
    }

    for (const field of ['location']) {
      if (
        body[field] !== undefined &&
        typeof body[field] !== 'string'
      ) {
        return next(new AppError(`${field} must be a string`, 400));
      }
    }

    if (
      body.workMode !== undefined &&
      !WORK_MODES.includes(body.workMode)
    ) {
      return next(new AppError('Invalid work mode', 400));
    }

    if (
      body.experienceLevel !== undefined &&
      !EXPERIENCE_LEVELS.includes(body.experienceLevel)
    ) {
      return next(new AppError('Invalid experience level', 400));
    }

    if (
      body.status !== undefined &&
      !OPPORTUNITY_STATUSES.includes(body.status)
    ) {
      return next(new AppError('Invalid opportunity status', 400));
    }

    const requiredSkills = await validateSkills(
      body.requiredSkills === undefined ? [] : body.requiredSkills
    );

    const applicationDeadline = validateDeadline(
      body.applicationDeadline
    );

    const opportunity = await Opportunity.create({
      title: body.title.trim(),
      description: body.description.trim(),
      organization: body.organization.trim(),
      type: body.type,
      ...(body.location !== undefined && {
        location: body.location.trim(),
      }),
      ...(body.workMode !== undefined && {
        workMode: body.workMode,
      }),
      ...(body.experienceLevel !== undefined && {
        experienceLevel: body.experienceLevel,
      }),
      requiredSkills,
      applicationDeadline,
      ...(body.status !== undefined && {
        status: body.status,
      }),
      createdBy: req.user._id,
    });

    await opportunity.populate([
      { path: 'requiredSkills', select: 'name category description' },
      { path: 'createdBy', select: 'name' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Opportunity created successfully',
      data: { opportunity },
    });
  } catch (error) {
    next(error);
  }
};

// Update an opportunity (admin only).
const updateOpportunity = async (req, res, next) => {
  try {
    const body = req.body || {};
    const suppliedFields = Object.keys(body);

    if (suppliedFields.length === 0) {
      return next(new AppError('No opportunity fields provided', 400));
    }

    if (
      typeof body !== 'object' ||
      Array.isArray(body) ||
      suppliedFields.some((field) => !ALLOWED_FIELDS.includes(field))
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    const updates = {};

    for (const field of [
      'title',
      'description',
      'organization',
      'location',
    ]) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== 'string') {
          return next(new AppError(`${field} must be a string`, 400));
        }

        updates[field] = body[field].trim();

        if (
          ['title', 'description', 'organization'].includes(field) &&
          !updates[field]
        ) {
          return next(new AppError(`${field} cannot be empty`, 400));
        }
      }
    }

    if (body.type !== undefined) {
      if (!OPPORTUNITY_TYPES.includes(body.type)) {
        return next(new AppError('Invalid opportunity type', 400));
      }

      updates.type = body.type;
    }

    if (body.workMode !== undefined) {
      if (!WORK_MODES.includes(body.workMode)) {
        return next(new AppError('Invalid work mode', 400));
      }

      updates.workMode = body.workMode;
    }

    if (body.experienceLevel !== undefined) {
      if (!EXPERIENCE_LEVELS.includes(body.experienceLevel)) {
        return next(new AppError('Invalid experience level', 400));
      }

      updates.experienceLevel = body.experienceLevel;
    }

    if (body.status !== undefined) {
      if (!OPPORTUNITY_STATUSES.includes(body.status)) {
        return next(new AppError('Invalid opportunity status', 400));
      }

      updates.status = body.status;
    }

    if (body.applicationDeadline !== undefined) {
      updates.applicationDeadline = validateDeadline(
        body.applicationDeadline
      );
    }

    if (body.requiredSkills !== undefined) {
      updates.requiredSkills = await validateSkills(body.requiredSkills);
    }

    const opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('requiredSkills', 'name category description')
      .populate('createdBy', 'name');

    if (!opportunity) {
      return next(new AppError('Opportunity not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Opportunity updated successfully',
      data: { opportunity },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
};
