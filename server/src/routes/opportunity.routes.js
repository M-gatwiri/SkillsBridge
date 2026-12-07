const express = require('express');

const {
  createOpportunity,
  listMyOpportunities,
  listPublishedOpportunities,
  getOpportunity,
  updateOpportunity,
  deleteOpportunity,
} = require('../controllers/opportunity.controller');

const { protect, optionalProtect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

router.get('/', listPublishedOpportunities);

router.post('/', protect, authorize('employer'), createOpportunity);
router.get('/me', protect, authorize('employer'), listMyOpportunities);
router.get('/:id', optionalProtect, getOpportunity);
router.patch('/:id', protect, authorize('employer'), updateOpportunity);
router.delete('/:id', protect, authorize('employer'), deleteOpportunity);

module.exports = router;
