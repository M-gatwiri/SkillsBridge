const User = require('../models/User');
const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
const MentorshipRequest = require('../models/MentorshipRequest');
const MentorshipSession = require('../models/MentorshipSession');

const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalUsers, learners, mentors, employers, admins, organizations, pendingOrganizations, verifiedOrganizations, opportunities, publishedOpportunities, requests, pendingRequests, sessions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'learner' }),
      User.countDocuments({ role: 'mentor' }),
      User.countDocuments({ role: 'employer' }),
      User.countDocuments({ role: 'admin' }),
      Organization.countDocuments(),
      Organization.countDocuments({ verificationStatus: 'pending' }),
      Organization.countDocuments({ verificationStatus: 'verified' }),
      Opportunity.countDocuments(),
      Opportunity.countDocuments({ status: 'published' }),
      MentorshipRequest.countDocuments(),
      MentorshipRequest.countDocuments({ status: 'pending' }),
      MentorshipSession.countDocuments(),
    ]);

    const recentUsers = await User.find().select('name email role isActive createdAt').sort({ createdAt: -1 }).limit(5);
    res.status(200).json({ success: true, data: { statistics: { totalUsers, roleCounts: { learners, mentors, employers, admins }, organizations, pendingOrganizations, verifiedOrganizations, opportunities, publishedOpportunities, mentorshipRequests: requests, pendingRequests, mentorshipSessions: sessions }, recentUsers } });
  } catch (error) { next(error); }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [usersByRole, opportunitiesByStatus, organizationsByStatus, requestsByStatus, sessionsByStatus] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Opportunity.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Organization.aggregate([{ $group: { _id: '$verificationStatus', count: { $sum: 1 } } }]),
      MentorshipRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      MentorshipSession.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [recentUsers, recentOpportunities, recentRequests] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Opportunity.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      MentorshipRequest.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    ]);

    res.status(200).json({ success: true, data: { usersByRole, opportunitiesByStatus, organizationsByStatus, requestsByStatus, sessionsByStatus, recent: { users: recentUsers, opportunities: recentOpportunities, mentorshipRequests: recentRequests } } });
  } catch (error) { next(error); }
};

module.exports = { getAdminDashboard, getAnalytics };
