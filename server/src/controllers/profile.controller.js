const Organization = require('../models/Organization');
const EmployerProfile = require('../models/EmployerProfile');
const MentorProfile = require('../models/MentorProfile');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { rankMentorMatches } = require('../services/mentorMatching.service');

const stringFields = (source, fields) => {
  const result = {};
  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      if (typeof source[field] !== 'string') {
        throw new AppError(`${field} must be a string`, 400);
      }
      result[field] = source[field].trim();
    }
  });
  return result;
};

const arrayFields = (source, fields) => {
  const result = {};
  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      if (!Array.isArray(source[field]) || !source[field].every((item) => typeof item === 'string')) {
        throw new AppError(`${field} must be an array of strings`, 400);
      }
      result[field] = source[field].map((item) => item.trim()).filter(Boolean);
    }
  });
  return result;
};

const upsertOrganization = async (req, res, next) => {
  try {
    if (!req.body.name || typeof req.body.name !== 'string') {
      return next(new AppError('Organization name is required', 400));
    }

    const updates = stringFields(req.body, ['name', 'description', 'industry', 'location', 'website']);
    if (req.body.size !== undefined) {
      if (!['1-10', '11-50', '51-200', '201-500', '501+'].includes(req.body.size)) {
        return next(new AppError('Invalid organization size', 400));
      }
      updates.size = req.body.size;
    }

    const organization = await Organization.findOneAndUpdate(
      { owner: req.user._id },
      updates,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    await EmployerProfile.findOneAndUpdate(
      { user: req.user._id },
      { organization: organization._id },
      { upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: { organization } });
  } catch (error) { next(error); }
};

const getOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findById(req.params.id).populate('owner', 'name profilePicture');
    if (!organization) return next(new AppError('Organization not found', 404));

    const publicOrganization = organization.toObject();
    delete publicOrganization.owner;
    publicOrganization.verificationStatus = organization.verificationStatus;
    res.status(200).json({ success: true, data: { organization: publicOrganization } });
  } catch (error) { next(error); }
};

const upsertEmployerProfile = async (req, res, next) => {
  try {
    const updates = stringFields(req.body, ['title', 'department', 'phone', 'location']);
    const profile = await EmployerProfile.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: { profile } });
  } catch (error) { next(error); }
};

const getEmployerProfile = async (req, res, next) => {
  try {
    const profile = await EmployerProfile.findOne({ user: req.user._id }).populate('organization');
    if (!profile) return next(new AppError('Employer profile not found', 404));
    res.status(200).json({ success: true, data: { profile } });
  } catch (error) { next(error); }
};

const upsertMentorProfile = async (req, res, next) => {
  try {
    const updates = stringFields(req.body, ['bio', 'experience', 'availability']);
    Object.assign(updates, arrayFields(req.body, ['expertise', 'skills']));

    if (req.body.yearsOfExperience !== undefined) {
      if (!Number.isInteger(req.body.yearsOfExperience) || req.body.yearsOfExperience < 0) {
        return next(new AppError('yearsOfExperience must be a non-negative integer', 400));
      }
      updates.yearsOfExperience = req.body.yearsOfExperience;
    }

    const profile = await MentorProfile.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({ success: true, data: { profile } });
  } catch (error) { next(error); }
};

const getMentorProfile = async (req, res, next) => {
  try {
    const profile = await MentorProfile.findById(req.params.id).populate('user', 'name profilePicture location headline');
    if (!profile) return next(new AppError('Mentor profile not found', 404));
    res.status(200).json({ success: true, data: { profile } });
  } catch (error) { next(error); }
};

const getMentorMatches = async (req, res, next) => {
  try {
    const learner = await User.findById(req.user._id)
      .populate('skills.skill', 'name');

    if (!learner) {
      return next(new AppError('Learner not found', 404));
    }

    const mentorUsers = await User.find({
      role: 'mentor',
      isActive: true,
    }).select('_id');

    const mentorIds = mentorUsers.map((user) => user._id);

    const mentors = await MentorProfile.find({
      user: { $in: mentorIds },
    }).populate('user', 'name profilePicture location headline');

    const requestedSkills = typeof req.query.skills === 'string'
      ? req.query.skills.split(',').map((skill) => skill.trim()).filter(Boolean)
      : [];

    const rankedMatches = rankMentorMatches(
      mentors,
      {
        careerInterests: learner.careerInterests || [],
        location: learner.location || '',
      },
      requestedSkills
    );

    res.status(200).json({
      success: true,
      results: rankedMatches.length,
      data: { matches: rankedMatches },
    });
  } catch (error) {
    next(error);
  }
};

const discoverMentors = async (req, res, next) => {
  try {
    const { expertise, skill, search, location } = req.query;
    const filter = {};

    if (expertise) filter.expertise = { $in: expertise.split(',').map((item) => item.trim()).filter(Boolean) };
    if (skill) filter.skills = { $in: skill.split(',').map((item) => item.trim()).filter(Boolean) };
    if (search) filter.$text = { $search: search.trim() };
    if (location) filter['user.location'] = new RegExp(location, 'i');

    const mentors = await MentorProfile.find(filter).populate('user', 'name profilePicture location headline').limit(50);
    res.status(200).json({ success: true, data: { mentors } });
  } catch (error) { next(error); }
};

module.exports = {
  upsertOrganization,
  getOrganization,
  upsertEmployerProfile,
  getEmployerProfile,
  upsertMentorProfile,
  getMentorProfile,
  discoverMentors,
  getMentorMatches,
};
