const QuizAttempt = require('../models/QuizAttempt');
const Student = require('../models/Student');

/**
 * Get current week boundaries (Monday 00:00:00 UTC to Sunday 23:59:59 UTC)
 */
const getWeekBoundaries = () => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0 is Sunday, 1 is Monday...
  const distanceToMonday = (dayOfWeek + 6) % 7;

  const startOfWeek = new Date(now);
  startOfWeek.setUTCDate(now.getUTCDate() - distanceToMonday);
  startOfWeek.setUTCHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setUTCDate(startOfWeek.getUTCDate() + 6);
  endOfWeek.setUTCHours(23, 59, 59, 999);

  return { startOfWeek, endOfWeek };
};

/**
 * Calculate Leaderboard rankings from real MongoDB QuizAttempt records.
 *
 * Ranking Formula:
 * - Best score per unique quiz to prevent score farming.
 * - Total Score = sum of highest scores across distinct quizzes.
 *
 * Tie-Breaking:
 * 1. Total score (descending)
 * 2. Perfect scores count (descending)
 * 3. Total correct answers (descending)
 * 4. Latest attempt date (ascending - earlier submission wins)
 *
 * Privacy:
 * - NEVER exposes student email, phone, or private data.
 */
const getLeaderboard = async ({ timeframe = 'all_time', page = 1, limit = 20, currentStudentId = null }) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const matchFilter = { status: 'submitted' };

  if (timeframe === 'weekly') {
    const { startOfWeek, endOfWeek } = getWeekBoundaries();
    matchFilter.submitted_at = { $gte: startOfWeek, $lte: endOfWeek };
  }

  // Fetch all submitted attempts matching filter
  const attempts = await QuizAttempt.find(matchFilter).lean();

  // Group attempts by student_id and quiz_id to compute best score per quiz
  const studentMap = {};

  attempts.forEach((att) => {
    const sId = att.student_id.toString();
    const qId = att.quiz_id.toString();

    if (!studentMap[sId]) {
      studentMap[sId] = {
        student_id: sId,
        quizScores: {}, // qId -> { bestScore, correct_count, submitted_at }
        perfectScores: 0,
        latestAttemptDate: new Date(0),
      };
    }

    const currentBest = studentMap[sId].quizScores[qId]?.score || -1;
    const score = att.score ?? 0;
    const submittedAt = new Date(att.submitted_at || att.createdAt);

    if (score > currentBest) {
      studentMap[sId].quizScores[qId] = {
        score,
        correct_count: att.correct_count || 0,
        submitted_at: submittedAt,
      };
    }

    if (submittedAt > studentMap[sId].latestAttemptDate) {
      studentMap[sId].latestAttemptDate = submittedAt;
    }
  });

  // Fetch student names for privacy-safe display
  const studentIds = Object.keys(studentMap);
  const students = await Student.find({ _id: { $in: studentIds } })
    .select('name')
    .lean();

  const studentNameMap = {};
  students.forEach((s) => {
    studentNameMap[s._id.toString()] = s.name;
  });

  // Compute aggregate stats per student
  const aggregatedRankings = Object.values(studentMap).map((item) => {
    const quizEntries = Object.values(item.quizScores);
    const totalScore = quizEntries.reduce((sum, q) => sum + q.score, 0);
    const totalCorrect = quizEntries.reduce((sum, q) => sum + (q.correct_count || 0), 0);
    const perfectCount = quizEntries.filter((q) => q.score === 100).length;

    return {
      student_id: item.student_id,
      student_name: studentNameMap[item.student_id] || 'Student',
      total_score: totalScore,
      quizzes_completed: quizEntries.length,
      perfect_scores_count: perfectCount,
      total_correct: totalCorrect,
      latest_attempt_date: item.latestAttemptDate,
    };
  });

  // Sort according to tie-breaking rules
  aggregatedRankings.sort((a, b) => {
    if (b.total_score !== a.total_score) {
      return b.total_score - a.total_score;
    }
    if (b.perfect_scores_count !== a.perfect_scores_count) {
      return b.perfect_scores_count - a.perfect_scores_count;
    }
    if (b.total_correct !== a.total_correct) {
      return b.total_correct - a.total_correct;
    }
    return new Date(a.latest_attempt_date) - new Date(b.latest_attempt_date);
  });

  // Assign ranks
  let currentRank = 1;
  const rankedStudents = aggregatedRankings.map((student, idx) => {
    if (
      idx > 0 &&
      student.total_score === aggregatedRankings[idx - 1].total_score &&
      student.perfect_scores_count === aggregatedRankings[idx - 1].perfect_scores_count &&
      student.total_correct === aggregatedRankings[idx - 1].total_correct
    ) {
      student.rank = aggregatedRankings[idx - 1].rank;
    } else {
      student.rank = idx + 1;
    }
    return student;
  });

  // Current student rank lookup
  let currentUserRank = null;
  if (currentStudentId) {
    const curId = currentStudentId.toString();
    const found = rankedStudents.find((s) => s.student_id === curId);
    if (found) {
      currentUserRank = {
        rank: found.rank,
        student_name: found.student_name,
        total_score: found.total_score,
        quizzes_completed: found.quizzes_completed,
        perfect_scores_count: found.perfect_scores_count,
        is_current_student: true,
      };
    } else {
      // If student hasn't taken any quiz this timeframe
      const currentStudent = await Student.findById(currentStudentId).select('name').lean();
      currentUserRank = {
        rank: null,
        student_name: currentStudent ? currentStudent.name : 'You',
        total_score: 0,
        quizzes_completed: 0,
        perfect_scores_count: 0,
        is_current_student: true,
      };
    }
  }

  // Paginate list
  const total = rankedStudents.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const paginatedItems = rankedStudents.slice(startIndex, startIndex + limitNum).map((s) => ({
    rank: s.rank,
    student_name: s.student_name,
    total_score: s.total_score,
    quizzes_completed: s.quizzes_completed,
    perfect_scores_count: s.perfect_scores_count,
    is_current_student: currentStudentId ? s.student_id === currentStudentId.toString() : false,
  }));

  // Extract top 3 podium if on page 1
  const podium = rankedStudents.slice(0, 3).map((s) => ({
    rank: s.rank,
    student_name: s.student_name,
    total_score: s.total_score,
    quizzes_completed: s.quizzes_completed,
    perfect_scores_count: s.perfect_scores_count,
    is_current_student: currentStudentId ? s.student_id === currentStudentId.toString() : false,
  }));

  const { startOfWeek, endOfWeek } = getWeekBoundaries();

  return {
    timeframe,
    week_range: timeframe === 'weekly' ? { start: startOfWeek, end: endOfWeek } : null,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
    },
    podium,
    rankings: paginatedItems,
    current_user_rank: currentUserRank,
  };
};

module.exports = {
  getLeaderboard,
  getWeekBoundaries,
};
