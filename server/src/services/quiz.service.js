const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const WeeklyChallenge = require('../models/WeeklyChallenge');
const { QuizScopeFactory } = require('../factories/quizScope.factory');
const { checkActiveSubscription } = require('./subscription.service');
const eventBus = require('../events/eventBus');
const mongoose = require('mongoose');

// Safely drop legacy unique index on QuizAttempt so unlimited retries are permitted
mongoose.connection.once('open', () => {
  QuizAttempt.collection.dropIndex('student_id_1_quiz_id_1').catch(() => {});
});

/**
 * Fisher-Yates shuffle returning a new array with randomized order.
 */
const shuffleArray = (items) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Resolve all quiz IDs whose questions contribute to a given quiz using QuizScopeFactory.
 */
const getEffectiveQuizIds = async (quiz) => {
  const resolver = QuizScopeFactory.getResolver(quiz.quiz_type);
  return await resolver.resolveQuizIds(quiz);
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
  // Notify cleanup observers to delete associated questions and attempts
  await eventBus.notifyAndCollect('quiz:deleted', { quizId: id });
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

  // Only weekly challenges are single-attempt; chapter, topic, and subtopic quizzes allow unlimited retries
  if (quiz.quiz_type === 'weekly') {
    const existingAttempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'submitted' });
    if (existingAttempt) {
      const error = new Error('You have already submitted this quiz');
      error.statusCode = 409;
      error.already_attempted = true;
      error.attempt_id = existingAttempt._id;
      throw error;
    }
  }

  // Questions WITHOUT correct_answer - only published/approved questions (including aggregated subtopic/topic questions)
  const allQuestions = await getEffectiveQuestionsForQuiz(quiz, false);
  if (allQuestions.length === 0) {
    const error = new Error('No published questions are available for this quiz yet.');
    error.statusCode = 400;
    throw error;
  }

  // Create or return existing in_progress attempt with randomized question selection
  let attempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'in_progress' });
  let selectedQuestions = [];

  if (attempt && Array.isArray(attempt.selected_question_ids) && attempt.selected_question_ids.length > 0) {
    const qMap = new Map(allQuestions.map((q) => [q._id.toString(), q]));
    selectedQuestions = attempt.selected_question_ids
      .map((id) => qMap.get(id.toString()))
      .filter(Boolean);
  }

  if (selectedQuestions.length === 0) {
    const shuffled = shuffleArray(allQuestions);
    const limit =
      quiz.questions_per_attempt && quiz.questions_per_attempt > 0
        ? Math.min(quiz.questions_per_attempt, shuffled.length)
        : shuffled.length;
    selectedQuestions = shuffled.slice(0, limit);
    const selectedIds = selectedQuestions.map((q) => q._id);
    const effectiveTotalMarks = selectedQuestions.reduce((sum, q) => sum + (q.positive_marks || 0), 0) || quiz.total_marks;

    if (!attempt) {
      attempt = await QuizAttempt.create({
        student_id: studentId,
        quiz_id: quizId,
        selected_question_ids: selectedIds,
        total_marks: effectiveTotalMarks,
        status: 'in_progress',
      });
    } else {
      attempt.selected_question_ids = selectedIds;
      attempt.total_marks = effectiveTotalMarks;
      await attempt.save();
    }
  }

  return { quiz, questions: selectedQuestions, attempt_id: attempt._id };
};

// Submit quiz: calculate score server-side
const submitQuiz = async (quizId, studentId, answers) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }

  let attempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'in_progress' }).sort({
    createdAt: -1,
  });
  if (!attempt) {
    const submittedAttempt = await QuizAttempt.findOne({ student_id: studentId, quiz_id: quizId, status: 'submitted' });
    if (submittedAttempt) {
      const error = new Error('Quiz already submitted');
      error.statusCode = 409;
      throw error;
    }
    const error = new Error('No active attempt found. Please start the quiz first.');
    error.statusCode = 400;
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

  // Fetch questions WITH correct_answer for server-side scoring (scoped to this attempt's selected questions if set)
  const allQuestions = await getEffectiveQuestionsForQuiz(quiz, true);
  let questions = allQuestions;
  if (Array.isArray(attempt.selected_question_ids) && attempt.selected_question_ids.length > 0) {
    const qMap = new Map(allQuestions.map((q) => [q._id.toString(), q]));
    const scoped = attempt.selected_question_ids.map((id) => qMap.get(id.toString())).filter(Boolean);
    if (scoped.length > 0) {
      questions = scoped;
    }
  }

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

  // Notify observers (e.g., achievement evaluator) about quiz submission
  eventBus.notify('quiz:submitted', { studentId, quizId, attempt });

  return attempt;
};

// Get a student's latest submitted attempt for a quiz
const getAttemptByQuizAndStudent = async (quizId, studentId) => {
  const attempt = await QuizAttempt.findOne({
    student_id: studentId,
    quiz_id: quizId,
    status: 'submitted',
  }).sort({ submitted_at: -1, createdAt: -1 });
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
    const allQuestions = await getEffectiveQuestionsForQuiz(targetQuiz, attempt.status === 'submitted');
    if (Array.isArray(attempt.selected_question_ids) && attempt.selected_question_ids.length > 0) {
      const qMap = new Map(allQuestions.map((q) => [q._id.toString(), q]));
      const scoped = attempt.selected_question_ids.map((id) => qMap.get(id.toString())).filter(Boolean);
      questions = scoped.length > 0 ? scoped : allQuestions;
    } else {
      questions = allQuestions;
    }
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
