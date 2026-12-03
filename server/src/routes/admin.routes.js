const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');
const { listUsers, updateUserStatus, listOrganizations, updateOrganizationStatus } = require('../controllers/admin.controller');

const router = express.Router();
router.use(protect, authorize('admin'));
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/organizations', listOrganizations);
router.patch('/organizations/:id/status', updateOrganizationStatus);

module.exports = router;
