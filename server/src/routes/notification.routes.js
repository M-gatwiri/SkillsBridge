const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { listNotifications, markRead, markAllRead } = require('../controllers/notification.controller');
const router = express.Router();
router.use(protect);
router.get('/', listNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markRead);
module.exports = router;
