const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');
const { getAnalytics } = require('../controllers/analytics.controller');

const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/', getAnalytics);

module.exports = router;
