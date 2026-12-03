const CareerPath = require('../models/CareerPath');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// Compare a learner's skills against a career path's required skills.
const getSkillsGap = async (req, res, next) => {
  try {
    const careerPath = await CareerPath.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate('requiredSkills.skill', 'name category description');

    if (!careerPath) {
      return next(new AppError('Career path not found', 404));
    }

    const user = await User.findById(req.user._id).populate(
      'skills.skill',
      'name category description'
    );

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const userSkillsMap = new Map(
      user.skills.map((entry) => [
        entry.skill._id.toString(),
        entry,
      ])
    );

    const matchedSkills = [];
    const missingRequiredSkills = [];
    const missingRecommendedSkills = [];

    for (const entry of careerPath.requiredSkills) {
      const skill = entry.skill;
      const userSkill = userSkillsMap.get(skill._id.toString());

      if (userSkill) {
        matchedSkills.push({
          skill,
          importance: entry.importance,
          proficiency: userSkill.proficiency,
          isLearning: userSkill.isLearning,
        });
      } else {
        const missingSkill = {
          skill,
          importance: entry.importance,
        };

        if (entry.importance === 'Required') {
          missingRequiredSkills.push(missingSkill);
        } else {
          missingRecommendedSkills.push(missingSkill);
        }
      }
    }

    const totalRequiredSkills = careerPath.requiredSkills.filter(
      (entry) => entry.importance === 'Required'
    ).length;

    const matchedRequiredSkills = matchedSkills.filter(
      (entry) => entry.importance === 'Required'
    ).length;

    const requiredSkillsCompletion = totalRequiredSkills === 0
      ? 100
      : Math.round((matchedRequiredSkills / totalRequiredSkills) * 100);

    res.status(200).json({
      success: true,
      data: {
        careerPath: {
          id: careerPath._id,
          name: careerPath.name,
          category: careerPath.category,
          experienceLevel: careerPath.experienceLevel,
        },
        summary: {
          totalRequiredSkills,
          matchedRequiredSkills,
          missingRequiredSkills: missingRequiredSkills.length,
          missingRecommendedSkills: missingRecommendedSkills.length,
          requiredSkillsCompletion,
        },
        matchedSkills,
        missingRequiredSkills,
        missingRecommendedSkills,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSkillsGap };
