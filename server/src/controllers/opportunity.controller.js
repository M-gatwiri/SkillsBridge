const Opportunity = require('../models/Opportunity');
const Organization = require('../models/Organization');
const AppError = require('../utils/AppError');

const TYPES = ['internship', 'entry-level', 'part-time', 'full-time', 'contract'];

const requireOrganization = async (employerId) => {
  const organization = await Organization.findOne({ owner: employerId });
  if (!organization) throw new AppError('Create an organization profile before adding opportunities', 400);
  return organization;
};

const validateOpportunityBody = (body, partial = false) => {
  const allowed = ['title', 'description', 'category', 'location', 'requirements', 'type', 'applicationDeadline', 'status'];
  const updates = {};

  allowed.forEach((field) => {
    if (!Object.prototype.hasOwnProperty.call(body, field)) return;

    if (field === 'requirements') {
      if (!Array.isArray(body[field]) || !body[field].every((item) => typeof item === 'string')) {
        throw new AppError('Requirements must be an array of strings', 400);
      }
      updates.requirements = body[field].map((item) => item.trim()).filter(Boolean);
      return;
    }

    if (typeof body[field] !== 'string' && field !== 'applicationDeadline') {
      throw new AppError(`${field} must be a string`, 400);
    }

    if (field === 'applicationDeadline') {
      const deadline = new Date(body[field]);
      if (Number.isNaN(deadline.getTime())) throw new AppError('Invalid application deadline', 400);
      if (deadline <= new Date()) throw new AppError('Application deadline must be in the future', 400);
      updates.applicationDeadline = deadline;
    } else {
      updates[field] = body[field].trim();
    }
  });

  if (!partial) {
    const required = ['title', 'description', 'category', 'location', 'type', 'applicationDeadline'];
    required.forEach((field) => {
      if (!Object.prototype.hasOwnProperty.call(updates, field)) throw new AppError(`${field} is required`, 400);
    });
  }

  if (updates.type !== undefined && !TYPES.includes(updates.type)) throw new AppError('Invalid opportunity type', 400);
  if (updates.status !== undefined && !['draft', 'published', 'closed'].includes(updates.status)) {
    throw new AppError('Invalid opportunity status', 400);
  }

  return updates;
};

const createOpportunity = async (req, res, next) => {
  try {
    const updates = validateOpportunityBody(req.body);
    const organization = await requireOrganization(req.user._id);

    const opportunity = await Opportunity.create({
      ...updates,
      employer: req.user._id,
      organization: organization._id,
    });

    res.status(201).json({ success: true, message: 'Opportunity created successfully', data: { opportunity } });
  } catch (error) { next(error); }
};

const listMyOpportunities = async (req, res, next) => {
  try {
    const opportunities = await Opportunity.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { opportunities } });
  } catch (error) { next(error); }
};

const listPublishedOpportunities = async (req, res, next) => {
  try {
    const { category, location, type, search } = req.query;
    const filter = { status: 'published', applicationDeadline: { $gt: new Date() } };
    if (category) filter.category = new RegExp(category, 'i');
    if (location) filter.location = new RegExp(location, 'i');
    if (type && TYPES.includes(type)) filter.type = type;
    if (search) filter.$text = { $search: search.trim() };

    const opportunities = await Opportunity.find(filter).populate('organization', 'name location industry verificationStatus').sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: { opportunities } });
  } catch (error) { next(error); }
};

const getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id).populate('organization', 'name location industry verificationStatus');
    if (!opportunity) return next(new AppError('Opportunity not found', 404));

    if (opportunity.status !== 'published' && (!req.user || String(opportunity.employer) !== String(req.user._id))) {
      return next(new AppError('Opportunity not found', 404));
    }

    res.status(200).json({ success: true, data: { opportunity } });
  } catch (error) { next(error); }
};

const updateOpportunity = async (req, res, next) => {
  try {
    const updates = validateOpportunityBody(req.body, true);
    if (Object.keys(updates).length === 0) return next(new AppError('No valid opportunity fields provided', 400));

    const opportunity = await Opportunity.findOne({ _id: req.params.id, employer: req.user._id });
    if (!opportunity) return next(new AppError('Opportunity not found or you do not own it', 404));

    Object.assign(opportunity, updates);
    await opportunity.save();

    res.status(200).json({ success: true, message: 'Opportunity updated successfully', data: { opportunity } });
  } catch (error) { next(error); }
};

const deleteOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOneAndDelete({ _id: req.params.id, employer: req.user._id });
    if (!opportunity) return next(new AppError('Opportunity not found or you do not own it', 404));
    res.status(200).json({ success: true, message: 'Opportunity deleted successfully' });
  } catch (error) { next(error); }
};

module.exports = {
  validateOpportunityBody,
  createOpportunity,
  listMyOpportunities,
  listPublishedOpportunities,
  getOpportunity,
  updateOpportunity,
  deleteOpportunity,
};
