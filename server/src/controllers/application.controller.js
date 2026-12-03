
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const AppError = require('../utils/AppError');

const REVIEW_STATUSES = [
  'Under Review',
  'Shortlisted',
  'Rejected',
  'Accepted',
];

const isValidId = (value) =>
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

const canManageOpportunity = (opportunity, user) =>
  user.role === 'admin' ||
  opportunity.createdBy.toString() === user._id.toString();

const getApplicationForUser = async (id, user) => {
  const application = await Application.findById(id)
    .populate('learner', 'name headline location education')
    .populate('opportunity', 'title organization type location status createdBy');

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  const isLearnerOwner =
    application.learner._id.toString() === user._id.toString();

  const isOpportunityManager =
    canManageOpportunity(application.opportunity, user);

  if (!isLearnerOwner && !isOpportunityManager) {
    throw new AppError('You do not have permission to access this application', 403);
  }

  return application;
};

// Submit an application.
const createApplication = async (req, res, next) => {
  try {
    const body = req.body || {};
    const allowedFields = ['opportunityId', 'coverLetter'];

    if (
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).some((field) => !allowedFields.includes(field))
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    if (!isValidId(body.opportunityId)) {
      return next(new AppError('A valid opportunity ID is required', 400));
    }

    if (
      body.coverLetter !== undefined &&
      typeof body.coverLetter !== 'string'
    ) {
      return next(new AppError('Cover letter must be a string', 400));
    }

    const coverLetter = (body.coverLetter || '').trim();

    if (coverLetter.length > 2000) {
      return next(new AppError('Cover letter cannot exceed 2000 characters', 400));
    }

    const opportunity = await Opportunity.findById(body.opportunityId);

    if (!opportunity) {
      return next(new AppError('Opportunity not found', 404));
    }

    if (
      opportunity.status !== 'Published' ||
      opportunity.applicationDeadline <= new Date()
    ) {
      return next(
        new AppError('This opportunity is not accepting applications', 400)
      );
    }

    const application = await Application.create({
      learner: req.user._id,
      opportunity: opportunity._id,
      coverLetter,
      status: 'Submitted',
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: req.user._id,
          note: 'Application submitted',
        },
      ],
    });

    await application.populate(
      'opportunity',
      'title organization type location applicationDeadline'
    );

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

// Get the logged-in learner's applications.
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({
      learner: req.user._id,
    })
      .populate(
        'opportunity',
        'title organization type location workMode applicationDeadline status'
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: applications.length,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
};

// Get one application with access restrictions.
const getApplication = async (req, res, next) => {
  try {
    const application = await getApplicationForUser(
      req.params.id,
      req.user
    );

    res.status(200).json({
      success: true,
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

// Withdraw an application owned by the logged-in learner.
const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return next(new AppError('Application not found', 404));
    }

    if (application.learner.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You can only withdraw your own applications', 403)
      );
    }

    if (!['Submitted', 'Under Review', 'Shortlisted'].includes(application.status)) {
      return next(
        new AppError('This application can no longer be withdrawn', 400)
      );
    }

    application.status = 'Withdrawn';
    application.statusHistory.push({
      status: 'Withdrawn',
      changedBy: req.user._id,
      note: 'Application withdrawn by learner',
    });

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

// Get applications submitted to an opportunity.
const getOpportunityApplications = async (req, res, next) => {
  try {
    if (!isValidId(req.params.opportunityId)) {
      return next(new AppError('Invalid opportunity ID', 400));
    }

    const opportunity = await Opportunity.findById(
      req.params.opportunityId
    );

    if (!opportunity) {
      return next(new AppError('Opportunity not found', 404));
    }

    if (!canManageOpportunity(opportunity, req.user)) {
      return next(
        new AppError('You do not have permission to view these applications', 403)
      );
    }

    const applications = await Application.find({
      opportunity: opportunity._id,
    })
      .populate('learner', 'name headline location education skills')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      results: applications.length,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
};

// Update an application status by an opportunity manager or admin.
const updateApplicationStatus = async (req, res, next) => {
  try {
    const body = req.body || {};
    const allowedFields = ['status', 'note'];

    if (
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).some((field) => !allowedFields.includes(field))
    ) {
      return next(new AppError('Request contains invalid fields', 400));
    }

    if (!REVIEW_STATUSES.includes(body.status)) {
      return next(new AppError('Invalid application status update', 400));
    }

    if (
      body.note !== undefined &&
      (typeof body.note !== 'string' || body.note.trim().length > 500)
    ) {
      return next(new AppError('Status note must be a string of at most 500 characters', 400));
    }

    const application = await Application.findById(req.params.id);

    if (!application) {
      return next(new AppError('Application not found', 404));
    }

    const opportunity = await Opportunity.findById(application.opportunity);

    if (!opportunity) {
      return next(new AppError('Opportunity not found', 404));
    }

    if (!canManageOpportunity(opportunity, req.user)) {
      return next(
        new AppError('You do not have permission to update this application', 403)
      );
    }

    const allowedTransitions = {
      Submitted: ['Under Review', 'Rejected'],
      'Under Review': ['Shortlisted', 'Rejected', 'Accepted'],
      Shortlisted: ['Rejected', 'Accepted'],
    };

    const allowedNextStatuses = allowedTransitions[application.status] || [];

    if (!allowedNextStatuses.includes(body.status)) {
      return next(
        new AppError(
          `Application cannot move from ${application.status} to ${body.status}`,
          400
        )
      );
    }

    application.status = body.status;
    application.statusHistory.push({
      status: body.status,
      changedBy: req.user._id,
      note: body.note?.trim() || '',
    });

    await application.save();

    await application.populate([
      { path: 'learner', select: 'name headline location education' },
      { path: 'opportunity', select: 'title organization type location' },
    ]);

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getApplication,
  withdrawApplication,
  getOpportunityApplications,
  updateApplicationStatus,
};
