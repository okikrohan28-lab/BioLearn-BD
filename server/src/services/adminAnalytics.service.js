/**
 * Admin Analytics Dashboard Service (Sprint 4 Deliverable 4.6)
 *
 * Provides high-level platform KPIs, academic scoring statistics,
 * curriculum difficulty indexing, and user engagement metrics.
 * Every metric includes documented numerator and denominator formulas.
 */

const Student = require('../models/Student');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Paper = require('../models/Paper');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');
const Subscription = require('../models/Subscription');
const PaymentTransaction = require('../models/PaymentTransaction');

const getStartDateForPeriod = (period) => {
  const now = new Date();
  switch (period) {
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case '90d':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case 'all':
    default:
      return null;
  }
};

const getAdminAnalyticsSummary = async (period = 'all') => {
  const periodStart = getStartDateForPeriod(period);

  const studentFilter = periodStart ? { createdAt: { $gte: periodStart } } : {};
  const attemptFilter = periodStart ? { createdAt: { $gte: periodStart } } : {};
  const subFilter = periodStart ? { createdAt: { $gte: periodStart } } : {};
  const paymentFilter = periodStart ? { createdAt: { $gte: periodStart } } : {};

  // 1. User metrics
  const [
    totalStudents,
    activeStudents,
    periodStudents,
    allAttempts,
    periodAttempts,
    totalQuizzes,
    totalQuestions,
    aiDraftQuestions,
    publishedQuestions,
    totalPapers,
    totalChapters,
    totalTopics,
    totalResources,
    allSubscriptions,
    activeSubscriptions,
    allPayments,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'active' }),
    periodStart ? Student.countDocuments(studentFilter) : Student.countDocuments(),
    QuizAttempt.find().populate('quiz_id').lean(),
    periodStart ? QuizAttempt.find(attemptFilter).populate('quiz_id').lean() : null,
    Quiz.countDocuments(),
    Question.countDocuments(),
    Question.countDocuments({ status: 'draft' }),
    Question.countDocuments({ status: { $ne: 'draft' } }),
    Paper.countDocuments(),
    Chapter.countDocuments(),
    Topic.countDocuments(),
    Resource.countDocuments(),
    Subscription.countDocuments(),
    Subscription.countDocuments({ status: 'active', end_date: { $gt: new Date() } }),
    PaymentTransaction.find({ status: 'completed' }).lean(),
  ]);

  const attemptsToUse = periodAttempts || allAttempts;
  const submittedAttempts = attemptsToUse.filter((a) => a.status === 'submitted');

  // Academic scoring calculations
  let averageScore = 0;
  let passRate = 0;
  let distinctionRate = 0;
  const scoreDistribution = {
    high: 0,   // >= 80%
    medium: 0, // 50% - 79%
    low: 0,    // < 50%
  };

  if (submittedAttempts.length > 0) {
    const scores = submittedAttempts.map((a) => (a.score !== undefined ? a.score : 0));
    const scoreSum = scores.reduce((sum, s) => sum + s, 0);
    averageScore = Math.round(scoreSum / scores.length);

    const passingAttempts = scores.filter((s) => s >= 50);
    passRate = Math.round((passingAttempts.length / scores.length) * 100);

    const distinctionAttempts = scores.filter((s) => s >= 80);
    distinctionRate = Math.round((distinctionAttempts.length / scores.length) * 100);

    scores.forEach((s) => {
      if (s >= 80) scoreDistribution.high++;
      else if (s >= 50) scoreDistribution.medium++;
      else scoreDistribution.low++;
    });
  }

  // Quiz Type breakdown
  const quizTypeBreakdown = {
    topic: 0,
    chapter: 0,
    weekly: 0,
  };

  attemptsToUse.forEach((a) => {
    const qType = a.quiz_id?.quiz_type || 'topic';
    if (quizTypeBreakdown[qType] !== undefined) {
      quizTypeBreakdown[qType]++;
    } else {
      quizTypeBreakdown.topic++;
    }
  });

  // Curriculum Difficulty / Hardest Chapters Index
  const chapterAttemptMap = {};
  submittedAttempts.forEach((a) => {
    const quiz = a.quiz_id;
    if (!quiz) return;
    const chId = quiz.chapter_id ? (typeof quiz.chapter_id === 'object' ? quiz.chapter_id._id?.toString() : quiz.chapter_id.toString()) : null;
    if (chId) {
      if (!chapterAttemptMap[chId]) {
        chapterAttemptMap[chId] = [];
      }
      chapterAttemptMap[chId].push(a.score ?? 0);
    }
  });

  const allChapters = await Chapter.find().populate('paper_id').lean();
  const chapterDifficultyList = allChapters.map((ch) => {
    const scores = chapterAttemptMap[ch._id.toString()] || [];
    const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    return {
      chapter_id: ch._id,
      title: ch.title,
      chapter_no: ch.chapter_no,
      paper_title: ch.paper_id?.title || 'Biology Paper',
      attempt_count: scores.length,
      average_score: avg,
    };
  })
  .filter((ch) => ch.attempt_count > 0)
  .sort((a, b) => (a.average_score || 0) - (b.average_score || 0))
  .slice(0, 5); // Hardest 5 chapters

  // Financial & Subscription stats
  const totalRevenue = allPayments.reduce((acc, p) => acc + (p.amount || 0), 0);

  return {
    period,
    filters_applied: {
      period_start: periodStart,
      period_end: new Date(),
    },
    metrics: {
      students: {
        total: totalStudents,
        active: activeStudents,
        period_new: periodStudents,
        formula: 'Registrations: Total count of verified student accounts created in period.',
      },
      quiz_attempts: {
        total: attemptsToUse.length,
        submitted: submittedAttempts.length,
        in_progress: attemptsToUse.length - submittedAttempts.length,
        by_type: quizTypeBreakdown,
        formula: 'Quiz Attempts: Total student assessments initialized / submitted.',
      },
      academic_performance: {
        average_score: averageScore,
        pass_rate: passRate,
        distinction_rate: distinctionRate,
        score_distribution: scoreDistribution,
        formulas: {
          average_score: 'Numerator: Sum of student scores (%) | Denominator: Total submitted attempts.',
          pass_rate: 'Numerator: Attempts with score >= 50% | Denominator: Total submitted attempts.',
          distinction_rate: 'Numerator: Attempts with score >= 80% | Denominator: Total submitted attempts.',
        },
      },
      curriculum_assets: {
        papers: totalPapers,
        chapters: totalChapters,
        topics: totalTopics,
        resources: totalResources,
        quizzes: totalQuizzes,
        questions: {
          total: totalQuestions,
          published: publishedQuestions,
          ai_drafts: aiDraftQuestions,
        },
      },
      hardest_chapters: chapterDifficultyList,
      subscriptions: {
        total: allSubscriptions,
        active: activeSubscriptions,
        total_revenue_bdt: totalRevenue,
      },
    },
  };
};

module.exports = {
  getAdminAnalyticsSummary,
};
