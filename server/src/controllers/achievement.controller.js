const achievementService = require('../services/achievement.service');

const getMyAchievements = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const achievements = await achievementService.evaluateAndGetAchievements(studentId);
    res.status(200).json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyAchievements,
};
