
const express = require('express');

const {
  getMyProfile,
  updateMyProfile,
} = require('../controllers/user.controller');

const {
  getMySkills,
  addMySkill,
  updateMySkill,
  removeMySkill,
} = require('../controllers/userSkill.controller');

const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

// User profile
router.get('/me', getMyProfile);
router.patch('/me', updateMyProfile);

// User skills
router.get('/me/skills', getMySkills);
router.post('/me/skills', addMySkill);
router.patch('/me/skills/:skillId', updateMySkill);
router.delete('/me/skills/:skillId', removeMySkill);

module.exports = router;
