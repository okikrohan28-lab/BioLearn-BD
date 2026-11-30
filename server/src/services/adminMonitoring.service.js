const mongoose = require('mongoose');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Student = require('../models/Student');
const Topic = require('../models/Topic');
const Chapter = require('../models/Chapter');
const Paper = require('../models/Paper');

/**
 * Get paginated quiz attempts with comprehensive filtering for administrators.
 */
const getQuizAttempts = async (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 15));
  const skip = (page - 1) * limit;

  const filter = {};

  // 1. Status filter
  if (query.status && ['submitted', 'in_progress'].includes(query.status)) {
    filter.status = query.status;
  }

  // 2. Specific Quiz filter
  if (query.quiz_id && mongoose.isValidObjectId(query.quiz_id)) {
    filter.quiz_id = query.quiz_id;
  }

  // 3. Date range filter
  if (query.start_date || query.end_date) {
    filter.createdAt = {};
    if (query.start_date) {
      filter.createdAt.$gte = new Date(query.start_date);
    }
    if (query.end_date) {
      const end = new Date(query.end_date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  // 4. Student search filter (by name or email)
  if (query.search && query.search.trim()) {
    const searchRegex = new RegExp(query.search.trim(), 'i');
    const matchingStudents = await Student.find({
      $or: [{ name: searchRegex }, { email: searchRegex }],
    })
      .select('_id')
      .lean();

    filter.student_id = { $in: matchingStudents.map((s) => s._id) };
  } else if (query.student_id && mongoose.isValidObjectId(query.student_id)) {
    filter.student_id = query.student_id;
  }

  // 5. Hierarchy filters: paper_id, chapter_id, topic_id, quiz_type
  let targetQuizIds = null;

  if (query.topic_id && mongoose.isValidObjectId(query.topic_id)) {
    const qList = await Quiz.find({ topic_id: query.topic_id }).select('_id').lean();
    targetQuizIds = qList.map((q) => q._id);
  } else if (query.chapter_id && mongoose.isValidObjectId(query.chapter_id)) {
    const chapterTopics = await Topic.find({ chapter_id: query.chapter_id }).select('_id').lean();
    const topicIds = chapterTopics.map((t) => t._id);
    const qList = await Quiz.find({
      $or: [{ chapter_id: query.chapter_id }, { topic_id: { $in: topicIds } }],
    })
      .select('_id')
      .lean();
    targetQuizIds = qList.map((q) => q._id);
  } else if (query.paper_id && mongoose.isValidObjectId(query.paper_id)) {
    const paperChapters = await Chapter.find({ paper_id: query.paper_id }).select('_id').lean();
    const chapterIds = paperChapters.map((c) => c._id);
    const paperTopics = await Topic.find({ chapter_id: { $in: chapterIds } }).select('_id').lean();
    const topicIds = paperTopics.map((t) => t._id);

    const qList = await Quiz.find({
      $or: [{ chapter_id: { $in: chapterIds } }, { topic_id: { $in: topicIds } }],
    })
      .select('_id')
      .lean();
    targetQuizIds = qList.map((q) => q._id);
  } else if (query.quiz_type && ['topic', 'chapter', 'weekly'].includes(query.quiz_type)) {
    const qList = await Quiz.find({ quiz_type: query.quiz_type }).select('_id').lean();
    targetQuizIds = qList.map((q) => q._id);
  }

  if (targetQuizIds !== null) {
    if (filter.quiz_id) {
      const existingIdStr = filter.quiz_id.toString();
      const inList = targetQuizIds.some((id) => id.toString() === existingIdStr);
      if (!inList) {
        return {
          attempts: [],
          pagination: { total: 0, page, limit, totalPages: 1 },
        };
      }
    } else {
      filter.quiz_id = { $in: targetQuizIds };
    }
  }

  // Execute query and count
  const [total, attempts] = await Promise.all([
    QuizAttempt.countDocuments(filter),
    QuizAttempt.find(filter)
      .populate('student_id', 'name email phone')
      .populate({
        path: 'quiz_id',
        select: 'title quiz_type total_marks pass_marks topic_id chapter_id',
        populate: [
          {
            path: 'topic_id',
            select: 'title topic_no chapter_id',
            populate: {
              path: 'chapter_id',
              select: 'title chapter_no paper_id',
              populate: { path: 'paper_id', select: 'title subject' },
            },
          },
          {
            path: 'chapter_id',
            select: 'title chapter_no paper_id',
            populate: { path: 'paper_id', select: 'title subject' },
          },
        ],
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);

  // Format response for admin dashboard display
  const formatted = attempts.map((att) => {
    const quiz = att.quiz_id || {};
    const student = att.student_id || {};

    let paperTitle = 'Biology Curriculum';
    let chapterTitle = '';
    let topicTitle = '';

    if (quiz.quiz_type === 'topic' && quiz.topic_id) {
      topicTitle = quiz.topic_id.title;
      if (quiz.topic_id.chapter_id) {
        chapterTitle = quiz.topic_id.chapter_id.title;
        if (quiz.topic_id.chapter_id.paper_id) {
          paperTitle = quiz.topic_id.chapter_id.paper_id.title;
        }
      }
    } else if (quiz.quiz_type === 'chapter' && quiz.chapter_id) {
      chapterTitle = quiz.chapter_id.title;
      if (quiz.chapter_id.paper_id) {
        paperTitle = quiz.chapter_id.paper_id.title;
      }
    } else if (quiz.quiz_type === 'weekly') {
      paperTitle = 'Weekly Arena Challenge';
    }

    return {
      _id: att._id,
      student: {
        _id: student._id,
        name: student.name || 'Anonymous Student',
        email: student.email || '',
        phone: student.phone || '',
      },
      quiz: {
        _id: quiz._id,
        title: quiz.title || 'Untitled Quiz',
        quiz_type: quiz.quiz_type || 'topic',
        total_marks: quiz.total_marks || att.total_marks || 0,
        pass_marks: quiz.pass_marks,
      },
      hierarchy: {
        paper_title: paperTitle,
        chapter_title: chapterTitle,
        topic_title: topicTitle,
      },
      score: att.score ?? 0,
      obtained_marks: att.obtained_marks ?? 0,
      total_marks: att.total_marks ?? quiz.total_marks ?? 0,
      correct_count: att.correct_count ?? 0,
      incorrect_count: att.incorrect_count ?? 0,
      unanswered_count: att.unanswered_count ?? 0,
      status: att.status,
      submitted_at: att.submitted_at,
      created_at: att.createdAt,
    };
  });

  return {
    attempts: formatted,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

/**
 * Get aggregated summary metrics for quiz monitoring.
 */
const getMonitoringMetrics = async () => {
  const [totalAttempts, submittedAttempts, distinctStudents, scoreStats] = await Promise.all([
    QuizAttempt.countDocuments(),
    QuizAttempt.countDocuments({ status: 'submitted' }),
    QuizAttempt.distinct('student_id'),
    QuizAttempt.aggregate([
      { $match: { status: 'submitted' } },
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$score' },
          maxScore: { $max: '$score' },
          minScore: { $min: '$score' },
          passingCount: {
            $sum: {
              $cond: [{ $gte: ['$score', 60] }, 1, 0],
            },
          },
        },
      },
    ]),
  ]);

  const stats = scoreStats[0] || {
    avgScore: 0,
    maxScore: 0,
    minScore: 0,
    passingCount: 0,
  };

  const passRate =
    submittedAttempts > 0 ? Math.round((stats.passingCount / submittedAttempts) * 100) : 0;

  return {
    total_attempts: totalAttempts,
    submitted_attempts: submittedAttempts,
    in_progress_attempts: totalAttempts - submittedAttempts,
    total_participating_students: distinctStudents.length,
    average_score: Math.round((stats.avgScore || 0) * 10) / 10,
    highest_score: stats.maxScore || 0,
    lowest_score: submittedAttempts > 0 ? stats.minScore || 0 : 0,
    pass_rate: passRate,
  };
};

/**
 * Get detailed individual quiz attempt with full question review for administrators.
 */
const getAttemptDetails = async (attemptId) => {
  if (!mongoose.isValidObjectId(attemptId)) {
    const error = new Error('Invalid attempt ID');
    error.statusCode = 400;
    throw error;
  }

  const attempt = await QuizAttempt.findById(attemptId)
    .populate('student_id', 'name email phone created_at')
    .populate({
      path: 'quiz_id',
      select: 'title description quiz_type total_marks pass_marks time_limit_minutes topic_id chapter_id',
      populate: [
        {
          path: 'topic_id',
          select: 'title topic_no chapter_id',
          populate: {
            path: 'chapter_id',
            select: 'title chapter_no paper_id',
            populate: { path: 'paper_id', select: 'title subject' },
          },
        },
        {
          path: 'chapter_id',
          select: 'title chapter_no paper_id',
          populate: { path: 'paper_id', select: 'title subject' },
        },
      ],
    })
    .lean();

  if (!attempt) {
    const error = new Error('Quiz attempt not found');
    error.statusCode = 404;
    throw error;
  }

  const quizId = attempt.quiz_id?._id || attempt.quiz_id;

  // Fetch full questions including correct_answer and explanation for admin review
  const questions = await Question.find({ quiz_id: quizId })
    .select('+correct_answer +explanation')
    .sort({ order: 1, createdAt: 1 })
    .lean();

  // Map student answers
  const answerMap = {};
  (attempt.answers || []).forEach((a) => {
    if (a.question_id) {
      answerMap[a.question_id.toString()] = a.selected_option;
    }
  });

  const questionReview = questions.map((q, idx) => {
    const studentChoice = answerMap[q._id.toString()] || null;
    const isCorrect = studentChoice && studentChoice === q.correct_answer;
    const isUnanswered = !studentChoice;

    return {
      question_no: idx + 1,
      _id: q._id,
      question_text: q.question_text,
      options: q.options || [],
      student_choice: studentChoice,
      correct_answer: q.correct_answer,
      positive_marks: q.positive_marks || 1,
      explanation: q.explanation || '',
      is_correct: isCorrect,
      is_unanswered: isUnanswered,
    };
  });

  const quiz = attempt.quiz_id || {};
  let paperTitle = 'Biology Curriculum';
  let chapterTitle = '';
  let topicTitle = '';

  if (quiz.quiz_type === 'topic' && quiz.topic_id) {
    topicTitle = quiz.topic_id.title;
    if (quiz.topic_id.chapter_id) {
      chapterTitle = quiz.topic_id.chapter_id.title;
      if (quiz.topic_id.chapter_id.paper_id) {
        paperTitle = quiz.topic_id.chapter_id.paper_id.title;
      }
    }
  } else if (quiz.quiz_type === 'chapter' && quiz.chapter_id) {
    chapterTitle = quiz.chapter_id.title;
    if (quiz.chapter_id.paper_id) {
      paperTitle = quiz.chapter_id.paper_id.title;
    }
  } else if (quiz.quiz_type === 'weekly') {
    paperTitle = 'Weekly Arena Challenge';
  }

  return {
    attempt: {
      _id: attempt._id,
      score: attempt.score ?? 0,
      obtained_marks: attempt.obtained_marks ?? 0,
      total_marks: attempt.total_marks ?? quiz.total_marks ?? 0,
      correct_count: attempt.correct_count ?? 0,
      incorrect_count: attempt.incorrect_count ?? 0,
      unanswered_count: attempt.unanswered_count ?? 0,
      status: attempt.status,
      submitted_at: attempt.submitted_at,
      created_at: attempt.createdAt,
    },
    student: attempt.student_id,
    quiz: {
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      quiz_type: quiz.quiz_type,
      total_marks: quiz.total_marks,
      pass_marks: quiz.pass_marks,
      time_limit_minutes: quiz.time_limit_minutes,
      hierarchy: {
        paper_title: paperTitle,
        chapter_title: chapterTitle,
        topic_title: topicTitle,
      },
    },
    questions: questionReview,
  };
};

module.exports = {
  getQuizAttempts,
  getMonitoringMetrics,
  getAttemptDetails,
};
