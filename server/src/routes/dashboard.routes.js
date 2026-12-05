const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');
const { getAdminDashboard } = require('../controllers/dashboard.controller');
const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/', getAdminDashboard);
module.exports = router;
