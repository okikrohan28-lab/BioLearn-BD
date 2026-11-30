const progressService = require('../services/progress.service');
const performanceReportService = require('../services/performanceReport.service');

const getStudentProgress = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const progress = await progressService.getStudentProgress(studentId);
    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sprint 4 Deliverable 4.4: View Detailed Performance Report
 */
const getPerformanceReport = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { startDate, endDate, paperId, quizType } = req.query;

    const report = await performanceReportService.getStudentDetailedPerformanceReport(studentId, {
      startDate,
      endDate,
      paperId,
      quizType,
    });

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentProgress,
  getPerformanceReport,
};
