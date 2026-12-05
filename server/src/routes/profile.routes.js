const express = require('express');

const {
  upsertOrganization,
  getOrganization,
  upsertEmployerProfile,
  getEmployerProfile,
  upsertMentorProfile,
  getMentorProfile,
  discoverMentors,
  getMentorMatches,
} = require('../controllers/profile.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

router.get('/organizations/:id', getOrganization);
router.get('/mentors', discoverMentors);
router.get('/mentors/matches/me', protect, authorize('learner'), getMentorMatches);
router.get('/mentors/:id', getMentorProfile);

router.put('/organizations/me', protect, authorize('employer'), upsertOrganization);
router.put('/employers/me', protect, authorize('employer'), upsertEmployerProfile);
router.get('/employers/me', protect, authorize('employer'), getEmployerProfile);
router.put('/mentors/me', protect, authorize('mentor'), upsertMentorProfile);

module.exports = router;
