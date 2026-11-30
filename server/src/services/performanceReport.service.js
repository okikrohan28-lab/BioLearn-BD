/**
 * Student Detailed Performance Report Service (Sprint 4 Deliverable 4.4)
 *
 * Provides comprehensive, aggregated performance analytics for individual students.
 * Enforces ownership: only returns data belonging to requesting student.
 * Supports date range and syllabus categorization filters.
 */

const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const Paper = require('../models/Paper');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');

const getStudentDetailedPerformanceReport = async (studentId, {
  startDate,
  endDate,
  paperId,
  quizType = 'all',
} = {}) => {
  // Build query filter
  const filter = {
    student_id: studentId,
  };

  // Date range filter
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  // Fetch attempts with quiz details
  const attempts = await QuizAttempt.find(filter)
    .populate({
      path: 'quiz_id',
      populate: [
        { path: 'topic_id', select: 'title topic_no chapter_id' },
        { path: 'chapter_id', select: 'title chapter_no paper_id' },
      ],
    })
    .sort({ submitted_at: -1, createdAt: -1 })
    .lean();

  // Load published Papers and Chapters for curriculum mapping
  const [papers, chapters] = await Promise.all([
    Paper.find({ status: 'published' }).lean(),
    Chapter.find({ status: 'published' }).lean(),
  ]);

  const paperMap = {};
  papers.forEach((p) => {
    paperMap[p._id.toString()] = p;
  });

  const chapterMap = {};
  chapters.forEach((c) => {
    chapterMap[c._id.toString()] = c;
  });

  // Filter by quizType and paperId if specified
  let filteredAttempts = attempts.filter((att) => {
    const quiz = att.quiz_id;
    if (!quiz) return false;

    // Filter by Quiz Type
    if (quizType && quizType !== 'all') {
      if (quiz.quiz_type !== quizType) return false;
    }

    // Filter by Paper ID
    if (paperId) {
      let attemptPaperId = null;
      if (quiz.chapter_id) {
        attemptPaperId = typeof quiz.chapter_id === 'object' ? quiz.chapter_id.paper_id?.toString() : null;
      } else if (quiz.topic_id) {
        const cId = typeof quiz.topic_id === 'object' ? quiz.topic_id.chapter_id?.toString() : null;
        if (cId && chapterMap[cId]) {
          attemptPaperId = chapterMap[cId].paper_id?.toString();
        }
      }
      if (attemptPaperId && attemptPaperId !== paperId) return false;
    }

    return true;
  });

  const totalAttempts = filteredAttempts.length;
  const submittedAttempts = filteredAttempts.filter((a) => a.status === 'submitted');
  const inProgressAttempts = filteredAttempts.filter((a) => a.status === 'in_progress');

  // Handle empty state gracefully
  if (submittedAttempts.length === 0) {
    return {
      summary: {
        total_attempts: totalAttempts,
        submitted_attempts: 0,
        in_progress_attempts: inProgressAttempts.length,
        average_score: 0,
        highest_score: 0,
        lowest_score: 0,
        pass_rate: 0,
        total_marks_obtained: 0,
        total_possible_marks: 0,
        accuracy_rate: 0,
        correct_count: 0,
        incorrect_count: 0,
        unanswered_count: 0,
      },
      paper_breakdown: [],
      chapter_breakdown: [],
      topic_strengths: {
        mastered: [],
        developing: [],
        weak: [],
      },
      attempt_history: [],
      is_empty: totalAttempts === 0,
    };
  }

  // Calculate summary metrics
  const scores = submittedAttempts.map((a) => (a.score !== undefined ? a.score : 0));
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);
  const passingCount = scores.filter((s) => s >= 50).length;
  const passRate = Math.round((passingCount / scores.length) * 100);

  let totalMarksObtained = 0;
  let totalPossibleMarks = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let totalUnanswered = 0;

  submittedAttempts.forEach((a) => {
    totalMarksObtained += a.obtained_marks || 0;
    totalPossibleMarks += a.total_marks || (a.quiz_id?.total_marks || 0);
    totalCorrect += a.correct_answers_count || 0;
    totalIncorrect += a.incorrect_answers_count || 0;
    totalUnanswered += a.unanswered_count || 0;
  });

  const totalAnsweredQuestions = totalCorrect + totalIncorrect;
  const accuracyRate = totalAnsweredQuestions > 0 ? Math.round((totalCorrect / totalAnsweredQuestions) * 100) : 0;

  // Chapter and Paper breakdown calculations
  const chapterStats = {};
  const paperStats = {};

  submittedAttempts.forEach((att) => {
    const q = att.quiz_id;
    if (!q) return;

    let chId = null;
    let chTitle = 'General Assessment';
    let chNo = null;
    let pId = null;
    let pTitle = 'Curriculum Core';

    if (q.chapter_id) {
      chId = typeof q.chapter_id === 'object' ? q.chapter_id._id?.toString() : q.chapter_id.toString();
      chTitle = typeof q.chapter_id === 'object' ? q.chapter_id.title : (chapterMap[chId]?.title || 'Chapter Quiz');
      chNo = typeof q.chapter_id === 'object' ? q.chapter_id.chapter_no : chapterMap[chId]?.chapter_no;
      pId = typeof q.chapter_id === 'object' ? q.chapter_id.paper_id?.toString() : chapterMap[chId]?.paper_id?.toString();
    } else if (q.topic_id) {
      const topChapterId = typeof q.topic_id === 'object' ? q.topic_id.chapter_id?.toString() : null;
      if (topChapterId && chapterMap[topChapterId]) {
        chId = topChapterId;
        chTitle = chapterMap[topChapterId].title;
        chNo = chapterMap[topChapterId].chapter_no;
        pId = chapterMap[topChapterId].paper_id?.toString();
      }
    }

    if (pId && paperMap[pId]) {
      pTitle = paperMap[pId].title;
    }

    // Group into chapterStats
    if (chId) {
      if (!chapterStats[chId]) {
        chapterStats[chId] = {
          chapter_id: chId,
          chapter_title: chTitle,
          chapter_no: chNo,
          paper_title: pTitle,
          attempts_count: 0,
          scores: [],
        };
      }
      chapterStats[chId].attempts_count++;
      chapterStats[chId].scores.push(att.score ?? 0);
    }

    // Group into paperStats
    if (pId) {
      if (!paperStats[pId]) {
        paperStats[pId] = {
          paper_id: pId,
          paper_title: pTitle,
          attempts_count: 0,
          scores: [],
        };
      }
      paperStats[pId].attempts_count++;
      paperStats[pId].scores.push(att.score ?? 0);
    }
  });

  const chapterBreakdown = Object.values(chapterStats).map((cs) => {
    const avg = Math.round(cs.scores.reduce((a, b) => a + b, 0) / cs.scores.length);
    let status = 'Developing';
    if (avg >= 80) status = 'Mastered';
    else if (avg < 50) status = 'Needs Focus';
    return {
      chapter_id: cs.chapter_id,
      chapter_title: cs.chapter_title,
      chapter_no: cs.chapter_no,
      paper_title: cs.paper_title,
      attempts_count: cs.attempts_count,
      average_score: avg,
      best_score: Math.max(...cs.scores),
      mastery_status: status,
    };
  }).sort((a, b) => (a.chapter_no || 0) - (b.chapter_no || 0));

  const paperBreakdown = Object.values(paperStats).map((ps) => {
    const avg = Math.round(ps.scores.reduce((a, b) => a + b, 0) / ps.scores.length);
    return {
      paper_id: ps.paper_id,
      paper_title: ps.paper_title,
      attempts_count: ps.attempts_count,
      average_score: avg,
      best_score: Math.max(...ps.scores),
    };
  });

  // Categorize topic / chapter strengths & weak areas
  const mastered = chapterBreakdown.filter((c) => c.average_score >= 80);
  const developing = chapterBreakdown.filter((c) => c.average_score >= 50 && c.average_score < 80);
  const weak = chapterBreakdown.filter((c) => c.average_score < 50);

  // Chronological attempt history with clear presentation fields
  const attemptHistory = filteredAttempts.map((att) => {
    const quiz = att.quiz_id || {};
    return {
      attempt_id: att._id,
      quiz_id: quiz._id,
      quiz_title: quiz.title || 'Biology Quiz',
      quiz_type: quiz.quiz_type || 'topic',
      score: att.score ?? 0,
      obtained_marks: att.obtained_marks ?? 0,
      total_marks: att.total_marks || quiz.total_marks || 0,
      correct_count: att.correct_answers_count || 0,
      incorrect_count: att.incorrect_answers_count || 0,
      unanswered_count: att.unanswered_count || 0,
      status: att.status,
      submitted_at: att.submitted_at || att.updatedAt || att.createdAt,
    };
  });

  return {
    summary: {
      total_attempts: totalAttempts,
      submitted_attempts: submittedAttempts.length,
      in_progress_attempts: inProgressAttempts.length,
      average_score: avgScore,
      highest_score: highestScore,
      lowest_score: lowestScore,
      pass_rate: passRate,
      total_marks_obtained: totalMarksObtained,
      total_possible_marks: totalPossibleMarks,
      accuracy_rate: accuracyRate,
      correct_count: totalCorrect,
      incorrect_count: totalIncorrect,
      unanswered_count: totalUnanswered,
    },
    paper_breakdown: paperBreakdown,
    chapter_breakdown: chapterBreakdown,
    topic_strengths: {
      mastered,
      developing,
      weak,
    },
    attempt_history: attemptHistory,
    is_empty: false,
  };
};

module.exports = {
  getStudentDetailedPerformanceReport,
};
