const MentorshipRequest = require('../models/MentorshipRequest');
const MentorshipSession = require('../models/MentorshipSession');
const MentorProfile = require('../models/MentorProfile');
const AppError = require('../utils/AppError');

const createRequest = async (req, res, next) => {
  try {
    const { mentorProfileId, message, goals = [] } = req.body;
    if (!mentorProfileId) return next(new AppError('mentorProfileId is required', 400));
    if (typeof message !== 'string' || message.trim().length < 10) return next(new AppError('Message must be at least 10 characters', 400));
    if (!Array.isArray(goals) || !goals.every((goal) => typeof goal === 'string')) return next(new AppError('Goals must be an array of strings', 400));

    const mentorProfile = await MentorProfile.findById(mentorProfileId);
    if (!mentorProfile) return next(new AppError('Mentor profile not found', 404));

    const existing = await MentorshipRequest.findOne({ learner: req.user._id, mentor: mentorProfile.user, status: 'pending' });
    if (existing) return next(new AppError('A pending mentorship request already exists', 409));

    const request = await MentorshipRequest.create({
      learner: req.user._id,
      mentor: mentorProfile.user,
      mentorProfile: mentorProfile._id,
      message: message.trim(),
      goals: goals.map((goal) => goal.trim()).filter(Boolean),
    });

    res.status(201).json({ success: true, message: 'Mentorship request submitted', data: { request } });
  } catch (error) { next(error); }
};

const listRequests = async (req, res, next) => {
  try {
    const filter = req.user.role === 'mentor' ? { mentor: req.user._id } : { learner: req.user._id };
    const requests = await MentorshipRequest.find(filter).populate('learner', 'name headline').populate('mentor', 'name headline').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { requests } });
  } catch (error) { next(error); }
};

const respondToRequest = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) return next(new AppError('Status must be accepted or rejected', 400));

    const request = await MentorshipRequest.findOne({ _id: req.params.id, mentor: req.user._id });
    if (!request) return next(new AppError('Mentorship request not found', 404));
    if (request.status !== 'pending') return next(new AppError('Only pending requests can be answered', 409));

    request.status = status;
    await request.save();
    res.status(200).json({ success: true, data: { request } });
  } catch (error) { next(error); }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await MentorshipRequest.findOne({ _id: req.params.id, learner: req.user._id });
    if (!request) return next(new AppError('Mentorship request not found', 404));
    if (!['pending', 'accepted'].includes(request.status)) return next(new AppError('This request cannot be cancelled', 409));

    request.status = 'cancelled';
    await request.save();
    res.status(200).json({ success: true, data: { request } });
  } catch (error) { next(error); }
};

const scheduleSession = async (req, res, next) => {
  try {
    const { scheduledAt, durationMinutes = 60, meetingLink = '', notes = '' } = req.body;
    const date = new Date(scheduledAt);
    if (Number.isNaN(date.getTime()) || date <= new Date()) return next(new AppError('A future valid scheduledAt date is required', 400));
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 240) return next(new AppError('durationMinutes must be between 15 and 240', 400));

    const request = await MentorshipRequest.findOne({ _id: req.params.requestId, mentor: req.user._id, status: 'accepted' });
    if (!request) return next(new AppError('Accepted mentorship request not found', 404));

    const conflict = await MentorshipSession.findOne({ mentor: req.user._id, scheduledAt: date, status: 'scheduled' });
    if (conflict) return next(new AppError('The mentor already has a session at this time', 409));

    const session = await MentorshipSession.create({
      request: request._id,
      learner: request.learner,
      mentor: request.mentor,
      scheduledAt: date,
      durationMinutes,
      meetingLink,
      notes,
    });

    res.status(201).json({ success: true, data: { session } });
  } catch (error) { next(error); }
};

const listSessions = async (req, res, next) => {
  try {
    const filter = req.user.role === 'mentor' ? { mentor: req.user._id } : { learner: req.user._id };
    const sessions = await MentorshipSession.find(filter).populate('request').sort({ scheduledAt: 1 });
    res.status(200).json({ success: true, data: { sessions } });
  } catch (error) { next(error); }
};

module.exports = { createRequest, listRequests, respondToRequest, cancelRequest, scheduleSession, listSessions };
