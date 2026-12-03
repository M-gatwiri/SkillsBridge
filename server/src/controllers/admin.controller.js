const User = require('../models/User');
const Organization = require('../models/Organization');
const AppError = require('../utils/AppError');

const listUsers = async (req, res, next) => {
  try {
    const { role, isActive, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).limit(500);
    res.status(200).json({ success: true, data: { users } });
  } catch (error) { next(error); }
};

const updateUserStatus = async (req, res, next) => {
  try {
    if (!['true', 'false'].includes(String(req.body.isActive))) return next(new AppError('isActive must be true or false', 400));
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive === true || req.body.isActive === 'true' }, { new: true, runValidators: true }).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, data: { user } });
  } catch (error) { next(error); }
};

const listOrganizations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;
    if (req.query.search) filter.name = new RegExp(req.query.search, 'i');
    const organizations = await Organization.find(filter).populate('owner', 'name email').sort({ createdAt: -1 }).limit(500);
    res.status(200).json({ success: true, data: { organizations } });
  } catch (error) { next(error); }
};

const updateOrganizationStatus = async (req, res, next) => {
  try {
    if (!['pending', 'verified', 'rejected'].includes(req.body.verificationStatus)) return next(new AppError('Invalid verification status', 400));
    const organization = await Organization.findByIdAndUpdate(req.params.id, { verificationStatus: req.body.verificationStatus }, { new: true, runValidators: true });
    if (!organization) return next(new AppError('Organization not found', 404));
    res.status(200).json({ success: true, data: { organization } });
  } catch (error) { next(error); }
};

module.exports = { listUsers, updateUserStatus, listOrganizations, updateOrganizationStatus };
