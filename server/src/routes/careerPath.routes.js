const express = require('express');

const {
  getCareerPaths,
  getCareerPath,
  createCareerPath,
  updateCareerPath,
  deactivateCareerPath,
  activateCareerPath,
} = require('../controllers/careerPath.controller');

const { getSkillsGap } = require('../controllers/skillsGap.controller');
const { protect } = require('../middleware/auth.middleware');
const {authorize} = require('../middleware/authorize.middleware');

const router = express.Router();

router.use(protect);

router.get('/:id/skills-gap', getSkillsGap);

router
  .route('/')
  .get(getCareerPaths)
  .post(authorize('admin'), createCareerPath);

router
  .route('/:id')
  .get(getCareerPath)
  .patch(authorize('admin'), updateCareerPath);

router.patch('/:id/deactivate', authorize('admin'), deactivateCareerPath);
router.patch('/:id/activate', authorize('admin'), activateCareerPath);

module.exports = router;
