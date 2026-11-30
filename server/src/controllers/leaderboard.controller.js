const leaderboardService = require('../services/leaderboard.service');
const Subscription = require('../models/Subscription');

const getLeaderboard = async (req, res, next) => {
  try {
    const { timeframe = 'all_time', page = 1, limit = 20 } = req.query;
    const currentStudentId = req.user ? req.user._id : null;

    const isAdmin = ['admin', 'superadmin'].includes(req.role);
    if (!isAdmin) {
      if (!currentStudentId) {
        return res.status(401).json({
          success: false,
          message: 'Leaderboard is exclusive to BioLearn BD Premium subscribers. Please log in.',
        });
      }
      const activeSub = await Subscription.findOne({
        student_id: currentStudentId,
        status: 'active',
        end_date: { $gt: new Date() },
      });
      if (!activeSub) {
        return res.status(403).json({
          success: false,
          is_premium_required: true,
          message: 'Leaderboard is exclusive to BioLearn BD Premium subscribers. Please subscribe to view rankings.',
        });
      }
    }

    const data = await leaderboardService.getLeaderboard({
      timeframe,
      page,
      limit,
      currentStudentId,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeaderboard,
};
