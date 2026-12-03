const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');
const {
  createRequest,
  listRequests,
  respondToRequest,
  cancelRequest,
  scheduleSession,
  listSessions,
} = require('../controllers/mentorship.controller');

const router = express.Router();

router.use(protect);
router.get('/requests', authorize('learner', 'mentor'), listRequests);
router.post('/requests', authorize('learner'), createRequest);
router.patch('/requests/:id/respond', authorize('mentor'), respondToRequest);
router.patch('/requests/:id/cancel', authorize('learner'), cancelRequest);
router.get('/sessions', authorize('learner', 'mentor'), listSessions);
router.post('/requests/:requestId/sessions', authorize('mentor'), scheduleSession);

module.exports = router;
