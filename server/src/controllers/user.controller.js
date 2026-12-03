const User = require('../models/User');
const AppError = require('../utils/AppError');

const getMyProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'bio',
      'headline',
      'profilePicture',
      'location',
      'education',
      'careerInterests',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid profile fields provided', 400));
    }

    if (
      updates.careerInterests !== undefined &&
      (!Array.isArray(updates.careerInterests) ||
        !updates.careerInterests.every(
          (interest) => typeof interest === 'string'
        ))
    ) {
      return next(new AppError('Career interests must be an array of strings', 400));
    }

    for (const field of allowedFields) {
      if (
        field !== 'careerInterests' &&
        updates[field] !== undefined &&
        typeof updates[field] !== 'string'
      ) {
        return next(
          new AppError(`${field} must be a string`, 400)
        );
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
};