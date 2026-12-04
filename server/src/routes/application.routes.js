const express = require('express');

const {
  createApplication,
  getMyApplications,
  getApplication,
  withdrawApplication,
  updateApplicationStatus,
} = require('../controllers/application.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('learner'), createApplication);
router.get('/me', authorize('learner'), getMyApplications);
router.get('/:id', getApplication);
router.patch('/:id/withdraw', authorize('learner'), withdrawApplication);
router.patch(
  '/:id/status',
  authorize('employer', 'admin'),
  updateApplicationStatus
);

module.exports = router;
