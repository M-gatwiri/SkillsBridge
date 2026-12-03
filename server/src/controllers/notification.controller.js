const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');

const listNotifications = async (req, res, next) => {
  try {
    const filter = { recipient: req.user._id };
    if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';
    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: { notifications } });
  } catch (error) { next(error); }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true }, { new: true });
    if (!notification) return next(new AppError('Notification not found', 404));
    res.status(200).json({ success: true, data: { notification } });
  } catch (error) { next(error); }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) { next(error); }
};

const createNotification = async ({ recipient, type, title, message, link = '' }) =>
  Notification.create({ recipient, type, title, message, link });

module.exports = { listNotifications, markRead, markAllRead, createNotification };
