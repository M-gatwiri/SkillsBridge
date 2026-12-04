const express = require('express');

const {
  getSkills,
  getSkill,
  createSkill,
  updateSkill,
  deactivateSkill,
    activateSkill,
} = require('../controllers/skill.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize.middleware');

const router = express.Router();

// All skills endpoints require authentication.
router.use(protect);

// Read access: all authenticated users.
router.get('/', getSkills);
router.get('/:id', getSkill);

// Management access: admins only.
router.post('/', authorize('admin'), createSkill);
router.patch('/:id', authorize('admin'), updateSkill);
router.patch('/:id/deactivate', authorize('admin'), deactivateSkill);
router.patch('/:id/activate', authorize('admin'), activateSkill);

module.exports = router;