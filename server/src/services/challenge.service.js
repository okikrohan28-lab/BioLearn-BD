const WeeklyChallenge = require('../models/WeeklyChallenge');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const { checkActiveSubscription } = require('./subscription.service');
const quizService = require('./quiz.service');

const getChallenges = async (isAdmin = false) => {
  const filter = isAdmin ? {} : { status: 'published' };
  const challenges = await WeeklyChallenge.find(filter)
    .populate('quiz_id', 'title total_marks time_limit_minutes status')
    .sort({ start_date: -1 })
    .lean();

  const quizIds = challenges.map((c) => c.quiz_id?._id || c.quiz_id).filter(Boolean);
  const questions = await Question.find({ quiz_id: { $in: quizIds } })
    .select('quiz_id positive_marks')
    .lean();

  const questionsByQuiz = {};
  questions.forEach((q) => {
    const qId = q.quiz_id.toString();
    if (!questionsByQuiz[qId]) questionsByQuiz[qId] = [];
    questionsByQuiz[qId].push(q);
  });

  const enriched = challenges.map((ch) => {
    const qId = ch.quiz_id?._id?.toString() || ch.quiz_id?.toString();
    const qList = (qId && questionsByQuiz[qId]) || [];
    const questionCount = qList.length;
    const computedTotalMarks = qList.reduce((sum, q) => sum + (q.positive_marks || 1), 0);
    return {
      ...ch,
      question_count: questionCount,
      quiz_id: ch.quiz_id
        ? {
            ...ch.quiz_id,
            total_marks: computedTotalMarks || ch.quiz_id.total_marks || 0,
            time_limit_minutes: ch.quiz_id.time_limit_minutes || ch.duration_minutes || 20,
          }
        : null,
    };
  });

  // Gating rule: Students must not see published challenges if they have no questions
  if (!isAdmin) {
    return enriched.filter((ch) => ch.question_count > 0);
  }
  return enriched;
};

const getChallengeById = async (id, isAdmin = false) => {
  const challenge = await WeeklyChallenge.findById(id).populate('quiz_id');
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  const targetQuizId = challenge.quiz_id?._id || challenge.quiz_id;
  let questions = [];
  if (targetQuizId) {
    if (isAdmin) {
      questions = await Question.find({ quiz_id: targetQuizId }).select('+correct_answer').sort({ order: 1, createdAt: 1 }).lean();
    } else {
      questions = await Question.find({ quiz_id: targetQuizId }).select('-correct_answer').sort({ order: 1, createdAt: 1 }).lean();
    }
  }

  const challengeObj = challenge.toObject();
  challengeObj.question_count = questions.length;
  challengeObj.questions = questions;
  return challengeObj;
};

const createChallenge = async (data) => {
  let quizId = data.quiz_id;
  const duration = Number(data.duration_minutes || data.duration || 20);
  const totalMarks = Number(data.total_marks || 0);

  // If no quiz provided, auto-create a dedicated Quiz of type 'weekly'
  if (!quizId) {
    const quiz = await Quiz.create({
      title: data.title,
      description: data.description || '',
      quiz_type: 'weekly',
      time_limit_minutes: duration,
      total_marks: totalMarks,
      status: data.status || 'published',
    });
    quizId = quiz._id;
  }

  const challenge = await WeeklyChallenge.create({
    ...data,
    quiz_id: quizId,
    duration_minutes: duration,
    total_marks: totalMarks,
  });

  // If initial questions array provided, insert questions
  if (Array.isArray(data.questions) && data.questions.length > 0) {
    const questionsToInsert = data.questions.map((q, idx) => ({
      quiz_id: quizId,
      question_text: q.question_text.trim(),
      options: q.options || [],
      correct_answer: q.correct_answer,
      positive_marks: Number(q.positive_marks) || 1,
      explanation: q.explanation || '',
      order: q.order !== undefined ? Number(q.order) : idx + 1,
    }));
    await Question.insertMany(questionsToInsert);
    const sumMarks = questionsToInsert.reduce((s, q) => s + q.positive_marks, 0);
    await Quiz.findByIdAndUpdate(quizId, { total_marks: sumMarks });
    await WeeklyChallenge.findByIdAndUpdate(challenge._id, { total_marks: sumMarks });
  }

  return await getChallengeById(challenge._id, true);
};

const updateChallenge = async (id, data) => {
  const challenge = await WeeklyChallenge.findById(id);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  const duration = data.duration_minutes || data.duration;
  if (duration !== undefined) data.duration_minutes = Number(duration);
  if (data.total_marks !== undefined) data.total_marks = Number(data.total_marks);

  const updated = await WeeklyChallenge.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).populate('quiz_id');

  // Synchronize linked quiz metadata
  if (updated.quiz_id) {
    const quizUpdates = {};
    if (data.title) quizUpdates.title = data.title;
    if (data.description !== undefined) quizUpdates.description = data.description;
    if (data.duration_minutes) quizUpdates.time_limit_minutes = data.duration_minutes;
    if (data.status) quizUpdates.status = data.status;
    await Quiz.findByIdAndUpdate(updated.quiz_id._id || updated.quiz_id, { $set: quizUpdates });
  }

  return await getChallengeById(id, true);
};

const deleteChallenge = async (id) => {
  const challenge = await WeeklyChallenge.findByIdAndDelete(id);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  if (challenge.quiz_id) {
    const targetQuizId = challenge.quiz_id._id || challenge.quiz_id;
    await Quiz.findByIdAndDelete(targetQuizId);
    await Question.deleteMany({ quiz_id: targetQuizId });
    await QuizAttempt.deleteMany({ quiz_id: targetQuizId });
  }
  return challenge;
};

// ==================== QUESTION MANAGEMENT FOR CHALLENGE ====================

const getChallengeQuestions = async (challengeId) => {
  const challenge = await WeeklyChallenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }
  const targetQuizId = challenge.quiz_id?._id || challenge.quiz_id;
  if (!targetQuizId) return [];
  return await Question.find({ quiz_id: targetQuizId }).select('+correct_answer').sort({ order: 1, createdAt: 1 });
};

const addChallengeQuestion = async (challengeId, questionData) => {
  const challenge = await WeeklyChallenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  let quizId = challenge.quiz_id;
  if (!quizId) {
    const quiz = await Quiz.create({
      title: challenge.title,
      quiz_type: 'weekly',
      time_limit_minutes: challenge.duration_minutes || 20,
      total_marks: 0,
      status: challenge.status || 'published',
    });
    quizId = quiz._id;
    challenge.quiz_id = quizId;
    await challenge.save();
  }

  const existingCount = await Question.countDocuments({ quiz_id: quizId });
  const question = await Question.create({
    quiz_id: quizId,
    question_text: questionData.question_text.trim(),
    options: questionData.options || [],
    correct_answer: questionData.correct_answer,
    positive_marks: Number(questionData.positive_marks) || 1,
    explanation: questionData.explanation || '',
    order: questionData.order !== undefined ? Number(questionData.order) : existingCount + 1,
  });

  // Recalculate marks
  const allQuestions = await Question.find({ quiz_id: quizId });
  const total = allQuestions.reduce((sum, q) => sum + (q.positive_marks || 1), 0);
  await Quiz.findByIdAndUpdate(quizId, { total_marks: total });
  await WeeklyChallenge.findByIdAndUpdate(challengeId, { total_marks: total });

  return question;
};

const bulkAddChallengeQuestions = async (challengeId, questionsArray) => {
  const challenge = await WeeklyChallenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  let quizId = challenge.quiz_id;
  if (!quizId) {
    const quiz = await Quiz.create({
      title: challenge.title,
      quiz_type: 'weekly',
      time_limit_minutes: challenge.duration_minutes || 20,
      total_marks: 0,
      status: challenge.status || 'published',
    });
    quizId = quiz._id;
    challenge.quiz_id = quizId;
    await challenge.save();
  }

  const existingCount = await Question.countDocuments({ quiz_id: quizId });
  const formatted = questionsArray.map((q, idx) => ({
    quiz_id: quizId,
    question_text: q.question_text.trim(),
    options: q.options || [],
    correct_answer: q.correct_answer,
    positive_marks: Number(q.positive_marks) || 1,
    explanation: q.explanation || '',
    order: q.order !== undefined ? Number(q.order) : existingCount + idx + 1,
  }));

  const inserted = await Question.insertMany(formatted);

  const allQuestions = await Question.find({ quiz_id: quizId });
  const total = allQuestions.reduce((sum, q) => sum + (q.positive_marks || 1), 0);
  await Quiz.findByIdAndUpdate(quizId, { total_marks: total });
  await WeeklyChallenge.findByIdAndUpdate(challengeId, { total_marks: total });

  return inserted;
};

const updateChallengeQuestion = async (challengeId, questionId, questionData) => {
  const question = await Question.findByIdAndUpdate(
    questionId,
    { $set: questionData },
    { new: true, runValidators: true }
  ).select('+correct_answer');

  if (!question) {
    const error = new Error('Question not found');
    error.statusCode = 404;
    throw error;
  }

  const allQuestions = await Question.find({ quiz_id: question.quiz_id });
  const total = allQuestions.reduce((sum, q) => sum + (q.positive_marks || 1), 0);
  await Quiz.findByIdAndUpdate(question.quiz_id, { total_marks: total });
  await WeeklyChallenge.findByIdAndUpdate(challengeId, { total_marks: total });

  return question;
};

const deleteChallengeQuestion = async (challengeId, questionId) => {
  const question = await Question.findByIdAndDelete(questionId);
  if (!question) {
    const error = new Error('Question not found');
    error.statusCode = 404;
    throw error;
  }

  const allQuestions = await Question.find({ quiz_id: question.quiz_id });
  const total = allQuestions.reduce((sum, q) => sum + (q.positive_marks || 1), 0);
  await Quiz.findByIdAndUpdate(question.quiz_id, { total_marks: total });
  await WeeklyChallenge.findByIdAndUpdate(challengeId, { total_marks: total });

  return question;
};

// ==================== STUDENT CHALLENGE PARTICIPATION ====================

const startChallenge = async (challengeId, studentId) => {
  const challenge = await WeeklyChallenge.findById(challengeId).populate('quiz_id');
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }
  if (challenge.status !== 'published') {
    const error = new Error('This challenge is not available');
    error.statusCode = 400;
    throw error;
  }

  const now = new Date();
  if (now < challenge.start_date) {
    const error = new Error('This challenge has not started yet');
    error.statusCode = 400;
    throw error;
  }
  if (now > challenge.end_date) {
    const error = new Error('This challenge has ended');
    error.statusCode = 400;
    throw error;
  }

  if (challenge.is_premium_only) {
    const hasActive = await checkActiveSubscription(studentId);
    if (!hasActive) {
      const error = new Error('This challenge requires an active premium subscription');
      error.statusCode = 403;
      throw error;
    }
  }

  const targetQuizId = challenge.quiz_id?._id || challenge.quiz_id;
  const questionCount = await Question.countDocuments({ quiz_id: targetQuizId });
  if (questionCount === 0) {
    const error = new Error('No published questions are available for this challenge yet.');
    error.statusCode = 400;
    throw error;
  }

  const quizResult = await quizService.startQuiz(targetQuizId.toString(), studentId);
  return {
    ...quizResult,
    challenge_id: challenge._id,
    challenge_title: challenge.title,
  };
};

const submitChallenge = async (challengeId, studentId, answers) => {
  const challenge = await WeeklyChallenge.findById(challengeId);
  if (!challenge) {
    const error = new Error('Challenge not found');
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();
  if (now > challenge.end_date) {
    const error = new Error('This challenge has ended and can no longer be submitted');
    error.statusCode = 400;
    throw error;
  }

  const targetQuizId = challenge.quiz_id?._id || challenge.quiz_id;
  return await quizService.submitQuiz(targetQuizId.toString(), studentId, answers);
};

module.exports = {
  getChallenges,
  getChallengeById,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getChallengeQuestions,
  addChallengeQuestion,
  bulkAddChallengeQuestions,
  updateChallengeQuestion,
  deleteChallengeQuestion,
  startChallenge,
  submitChallenge,
};
