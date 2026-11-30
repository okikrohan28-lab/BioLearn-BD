const adminMonitoringService = require('../services/adminMonitoring.service');
const adminAnalyticsService = require('../services/adminAnalytics.service');

const getQuizAttempts = async (req, res, next) => {
  try {
    const data = await adminMonitoringService.getQuizAttempts(req.query);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getMonitoringMetrics = async (req, res, next) => {
  try {
    const data = await adminMonitoringService.getMonitoringMetrics();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getAttemptDetails = async (req, res, next) => {
  try {
    const data = await adminMonitoringService.getAttemptDetails(req.params.attemptId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sprint 4 Deliverable 4.6: View Analytics Dashboard
 */
const getAnalyticsSummary = async (req, res, next) => {
  try {
    const { period } = req.query;
    const data = await adminAnalyticsService.getAdminAnalyticsSummary(period);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizAttempts,
  getMonitoringMetrics,
  getAttemptDetails,
  getAnalyticsSummary,
};
