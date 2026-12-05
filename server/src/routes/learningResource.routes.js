const express = require('express');

const {
  getLearningResources,
  getLearningResource,
  createLearningResource,
  updateLearningResource,
  deactivateLearningResource,
  activateLearningResource,
} = require('../controllers/learningResource.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

router.use(protect);

// All authenticated users can browse resources.
router.get('/', getLearningResources);
router.get('/:id', getLearningResource);

// Only admins can manage resources.
router.post('/', authorize('admin'), createLearningResource);
router.patch('/:id', authorize('admin'), updateLearningResource);
router.patch('/:id/deactivate', authorize('admin'), deactivateLearningResource);
router.patch('/:id/activate', authorize('admin'), activateLearningResource);

module.exports = router;
