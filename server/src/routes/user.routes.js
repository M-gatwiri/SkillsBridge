const express = require('express');

const {
  getMyProfile,
  updateMyProfile,
} = require('../controllers/user.controller');

const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/me', getMyProfile);
router.patch('/me', updateMyProfile);

module.exports = router;