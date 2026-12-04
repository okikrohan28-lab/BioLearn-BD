const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const WeeklyChallenge = require('../models/WeeklyChallenge');
const Topic = require('../models/Topic');
const Subtopic = require('../models/Subtopic');
const { checkActiveSubscription } = require('./subscription.service');

/**
 * Resolve all quiz IDs whose questions contribute to a given quiz:
 * - subtopic quiz: only its own questions
 * - topic quiz: its own questions + all published subtopic quizzes under its topic
 * - chapter quiz: its own questions + all published topic & subtopic quizzes under its chapter
 */
const getEffectiveQuizIds = async (quiz) => {
  const quizIds = [quiz._id];

  if (quiz.quiz_type === 'subtopic') {
    const subIds =
      Array.isArray(quiz.subtopic_ids) && quiz.subtopic_ids.length > 0
        ? quiz.subtopic_ids
        : quiz.subtopic_id
        ? [quiz.subtopic_id]
        : [];
    if (subIds.length > 1) {
      const subQuizzes = await Quiz.find({
        quiz_type: 'subtopic',
        subtopic_id: { $in: subIds },
        status: 'published',
      })
        .select('_id')
        .lean();
      subQuizzes.forEach((sq) => {
        if (sq._id.toString() !== quiz._id.toString()) quizIds.push(sq._id);
      });
    }
  } else if (quiz.quiz_type === 'topic') {
    const tIds =
      Array.isArray(quiz.topic_ids) && quiz.topic_ids.length > 0
        ? quiz.topic_ids
        : quiz.topic_id
        ? [quiz.topic_id]
        : [];
    if (tIds.length > 0) {
      const subtopics = await Subtopic.find({ topic_id: { $in: tIds } }).select('_id').lean();
      const subtopicIds = subtopics.map((s) => s._id);
      const [otherTopicQuizzes, subQuizzes] = await Promise.all([
        tIds.length > 1
          ? Quiz.find({ quiz_type: 'topic', topic_id: { $in: tIds }, status: 'published' }).select('_id').lean()
          : Promise.resolve([]),
        subtopicIds.length > 0
          ? Quiz.find({ quiz_type: 'subtopic', subtopic_id: { $in: subtopicIds }, status: 'published' })
              .select('_id')
              .lean()
          : Promise.resolve([]),
      ]);
      otherTopicQuizzes.forEach((tq) => {
        if (tq._id.toString() !== quiz._id.toString()) quizIds.push(tq._id);
      });
      subQuizzes.forEach((sq) => quizIds.push(sq._id));
    }
  } else if (quiz.quiz_type === 'chapter') {
    const cIds =
      Array.isArray(quiz.chapter_ids) && quiz.chapter_ids.length > 0
        ? quiz.chapter_ids
        : quiz.chapter_id
        ? [quiz.chapter_id]
        : [];
    if (cIds.length > 0) {
      const topics = await Topic.find({ chapter_id: { $in: cIds } }).select('_id').lean();
      const topicIds = topics.map((t) => t._id);
      const subtopics =
        topicIds.length > 0
          ? await Subtopic.find({ topic_id: { $in: topicIds } }).select('_id').lean()
          : [];
      const subtopicIds = subtopics.map((s) => s._id);

      const [otherChapterQuizzes, topicQuizzes, subQuizzes] = await Promise.all([
        cIds.length > 1
          ? Quiz.find({ quiz_type: 'chapter', chapter_id: { $in: cIds }, status: 'published' }).select('_id').lean()
          : Promise.resolve([]),
        topicIds.length > 0
          ? Quiz.find({ quiz_type: 'topic', topic_id: { $in: topicIds }, status: 'published' }).select('_id').lean()
          : Promise.resolve([]),
        subtopicIds.length > 0
          ? Quiz.find({ quiz_type: 'subtopic', subtopic_id: { $in: subtopicIds }, status: 'published' })
              .select('_id')
              .lean()
          : Promise.resolve([]),
      ]);

      otherChapterQuizzes.forEach((cq) => {
        if (cq._id.toString() !== quiz._id.toString()) quizIds.push(cq._id);
      });
      topicQuizzes.forEach((tq) => quizIds.push(tq._id));
      subQuizzes.forEach((sq) => quizIds.push(sq._id));
    }
  }

  return quizIds;
};

const getEffectiveQuestionsForQuiz = async (quiz, includeCorrectAnswer = false) => {
  const quizIds = await getEffectiveQuizIds(quiz);
  const q = Question.find({
    quiz_id: { $in: quizIds },
    status: { $ne: 'draft' },
  }).sort({ order: 1, createdAt: 1 });
  if (includeCorrectAnswer) {
    q.select('+correct_answer');
  } else {
    q.select('-correct_answer');
  }
  return await q.exec();
};

const getQuizzes = async (query, isAdmin = false) => {
  const filter = {};
  if (query.subtopicId) filter.subtopic_id = query.subtopicId;
  if (query.topicId) filter.topic_id = query.topicId;
  if (query.chapterId) filter.chapter_id = query.chapterId;
  if (query.quizType) filter.quiz_type = query.quizType;
  if (!isAdmin) filter.status = 'published';
  return await Quiz.find(filter).sort({ createdAt: -1 });
};

const getQuizById = async (id) => {
  const quiz = await Quiz.findById(id);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }
  return quiz;
};

const createQuiz = async (data) => {
  const quiz = new Quiz(data);
  return await quiz.save();
};

const updateQuiz = async (id, data) => {
  // Need to run pre-save validation; use findById + save
  const quiz = await Quiz.findById(id);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }
  Object.assign(quiz, data);
  return await quiz.save();
};

const deleteQuiz = async (id) => {
  const quiz = await Quiz.findByIdAndDelete(id);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }
  // Also delete associated questions and attempts
  await Question.deleteMany({ quiz_id: id });
  await QuizAttempt.deleteMany({ quiz_id: id });
  return quiz;
};

// Start a quiz: return questions WITHOUT correct_answer
const startQuiz = async (quizId, studentId) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }
  if (quiz.status !== 'published') {
    const error = new Error('This quiz is not available');
    error.statusCode = 400;
    throw error;
  }

  // If this is a weekly challenge quiz, enforce timeline and subscription
  if (quiz.quiz_type === 'weekly') {
    const challenge = await WeeklyChallenge.findOne({ quiz_id: quizId });
    if (challenge) {
      const now = new Date();
      if (now < challenge.start_date) {
        const error = new Error('This weekly challenge has not started yet.');
        error.statusCode = 400;
        throw error;
      }
      if (now > challenge.end_date) {
        const error = new Error('This weekly challenge has ended.');
        error.statusCode = 400;
        throw error;
      }
      const hasActive = await checkActiveSubscription(studentId);
      if (!hasActive) {
        const error = new Error('This weekly challenge requires an active BioLearn BD Premium subscription.');
        error.statusCode = 403;
        throw error;
      }
    }
  }

  // Check if student already submitted
  const existingAttempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'submitted' });
  if (existingAttempt) {
    const error = new Error('You have already submitted this quiz');
    error.statusCode = 409;
    error.already_attempted = true;
    error.attempt_id = existingAttempt._id;
    throw error;
  }

  // Questions WITHOUT correct_answer - only published/approved questions (including aggregated subtopic/topic questions)
  const questions = await getEffectiveQuestionsForQuiz(quiz, false);
  if (questions.length === 0) {
    const error = new Error('No published questions are available for this quiz yet.');
    error.statusCode = 400;
    throw error;
  }

  const effectiveTotalMarks = questions.reduce((sum, q) => sum + (q.positive_marks || 0), 0) || quiz.total_marks;

  // Create or return existing in_progress attempt
  let attempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'in_progress' });
  if (!attempt) {
    attempt = await QuizAttempt.create({
      student_id: studentId,
      quiz_id: quizId,
      total_marks: effectiveTotalMarks,
      status: 'in_progress',
    });
  }

  return { quiz, questions, attempt_id: attempt._id };
};

// Submit quiz: calculate score server-side
const submitQuiz = async (quizId, studentId, answers) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }

  const attempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId });
  if (!attempt) {
    const error = new Error('No active attempt found. Please start the quiz first.');
    error.statusCode = 400;
    throw error;
  }
  if (attempt.status === 'submitted') {
    const error = new Error('Quiz already submitted');
    error.statusCode = 409;
    throw error;
  }

  // If this is a weekly challenge quiz, verify deadline and subscription (5.4)
  if (quiz.quiz_type === 'weekly') {
    const challenge = await WeeklyChallenge.findOne({ quiz_id: quizId });
    if (challenge) {
      if (new Date() > challenge.end_date) {
        const error = new Error('This weekly challenge has ended and can no longer be submitted.');
        error.statusCode = 400;
        throw error;
      }
      const hasActive = await checkActiveSubscription(studentId);
      if (!hasActive) {
        const error = new Error('This weekly challenge requires an active BioLearn BD Premium subscription.');
        error.statusCode = 403;
        throw error;
      }
    }
  }

  // Fetch questions WITH correct_answer for server-side scoring (excluding drafts)
  const questions = await getEffectiveQuestionsForQuiz(quiz, true);

  let obtained_marks = 0;
  let correct_count = 0;
  let incorrect_count = 0;
  let unanswered_count = 0;

  const answerMap = {};
  if (Array.isArray(answers)) {
    answers.forEach((a) => {
      answerMap[a.question_id ? a.question_id.toString() : ''] = a.selected_option;
    });
  }

  questions.forEach((q) => {
    const selected = answerMap[q._id.toString()];
    if (!selected) {
      unanswered_count++;
    } else if (selected === q.correct_answer) {
      correct_count++;
      obtained_marks += q.positive_marks;
    } else {
      incorrect_count++;
    }
  });

  const questionTotalMarks = questions.reduce((sum, q) => sum + (q.positive_marks || 0), 0);
  const total_marks = questionTotalMarks || quiz.total_marks || 1;
  const score = Math.round((obtained_marks / total_marks) * 100);

  if (quiz.total_marks !== total_marks) {
    quiz.total_marks = total_marks;
    await quiz.save();
  }

  attempt.answers = answers || [];
  attempt.score = score;
  attempt.total_marks = total_marks;
  attempt.obtained_marks = obtained_marks;
  attempt.correct_count = correct_count;
  attempt.incorrect_count = incorrect_count;
  attempt.unanswered_count = unanswered_count;
  attempt.status = 'submitted';
  attempt.submitted_at = new Date();
  await attempt.save();

  return attempt;
};

// Get a student's attempt for a quiz
const getAttemptByQuizAndStudent = async (quizId, studentId) => {
  const attempt = await QuizAttempt.findOne({
    student_id: studentId,
    quiz_id: quizId,
    status: 'submitted',
  });
  if (!attempt) {
    const error = new Error('No attempt found for this quiz');
    error.statusCode = 404;
    throw error;
  }
  return attempt;
};

// Get a specific attempt with answer review (correct_answer only after submission)
const getAttemptById = async (attemptId, studentId) => {
  const attempt = await QuizAttempt.findById(attemptId).populate('quiz_id');
  if (!attempt) {
    const error = new Error('Attempt not found');
    error.statusCode = 404;
    throw error;
  }
  if (attempt.student_id.toString() !== studentId.toString()) {
    const error = new Error('Access denied');
    error.statusCode = 403;
    throw error;
  }

  const targetQuiz = attempt.quiz_id && attempt.quiz_id.quiz_type ? attempt.quiz_id : await Quiz.findById(attempt.quiz_id);
  let questions = [];
  if (targetQuiz) {
    questions = await getEffectiveQuestionsForQuiz(targetQuiz, attempt.status === 'submitted');
  }

  return { attempt, questions };
};

// Get all attempts for a student
const getMyAttempts = async (studentId) => {
  return await QuizAttempt.find({ student_id: studentId })
    .populate('quiz_id', 'title quiz_type total_marks status')
    .sort({ createdAt: -1 });
};

module.exports = {
  getQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  startQuiz,
  submitQuiz,
  getAttemptByQuizAndStudent,
  getAttemptById,
  getMyAttempts,
};
