const express = require('express');

const {
  getOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
} = require('../controllers/opportunity.controller');

const {
  getOpportunityApplications,
} = require('../controllers/application.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getOpportunities)
  .post(authorize('admin'), createOpportunity);

router.get(
  '/:opportunityId/applications',
  authorize('employer', 'admin'),
  getOpportunityApplications
);

router.route('/:id')
  .get(getOpportunity)
  .patch(authorize('admin'), updateOpportunity);

module.exports = router;
