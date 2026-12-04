const ExerciseQuestion = require('../models/ExerciseQuestion');
const Topic = require('../models/Topic');

const getTopicExercises = async (topicId, isAdmin = false, isAuthenticated = false, subtopicId = null) => {
  const filter = { topic_id: topicId };
  if (subtopicId) {
    filter.subtopic_id = subtopicId;
  }
  if (!isAdmin) {
    filter.status = 'published';
  }

  const query = ExerciseQuestion.find(filter).sort({ order: 1, createdAt: 1 });
  if (isAdmin) {
    query.select('+correct_answer');
  } else if (!isAuthenticated) {
    query.select('-correct_answer -explanation');
  } else {
    query.select('-correct_answer');
  }
  return await query.exec();
};

const getChapterExercises = async (chapterId, isAdmin = false, isAuthenticated = false) => {
  const topics = await Topic.find({ chapter_id: chapterId }).select('_id').lean();
  const topicIds = topics.map((t) => t._id);
  const filter = { topic_id: { $in: topicIds } };
  if (!isAdmin) {
    filter.status = 'published';
  }

  const query = ExerciseQuestion.find(filter).sort({ order: 1, createdAt: 1 });
  if (isAdmin) {
    query.select('+correct_answer');
  } else if (!isAuthenticated) {
    query.select('-correct_answer -explanation');
  } else {
    query.select('-correct_answer');
  }
  return await query.exec();
};

const gradeExerciseQuestions = (questions, submittedAnswers = []) => {
  const answerMap = {};
  if (Array.isArray(submittedAnswers)) {
    submittedAnswers.forEach((ans) => {
      if (ans && ans.question_id) {
        answerMap[ans.question_id.toString()] = ans.selected_option;
      }
    });
  }

  let total_marks = 0;
  let obtained_marks = 0;
  let correct_count = 0;
  let incorrect_count = 0;
  let unanswered_count = 0;

  const results = questions.map((q) => {
    const qIdStr = q._id.toString();
    const selected = answerMap[qIdStr] || null;
    const isCorrect = selected !== null && selected === q.correct_answer;
    const marks = q.positive_marks || 1;
    total_marks += marks;

    if (!selected) {
      unanswered_count++;
    } else if (isCorrect) {
      correct_count++;
      obtained_marks += marks;
    } else {
      incorrect_count++;
    }

    return {
      question_id: q._id,
      question_text: q.question_text,
      options: q.options,
      selected_option: selected,
      correct_answer: q.correct_answer,
      is_correct: isCorrect,
      explanation: q.explanation || '',
      positive_marks: marks,
    };
  });

  const score_percent = total_marks > 0 ? Math.round((obtained_marks / total_marks) * 100) : 0;

  return {
    total_questions: questions.length,
    total_marks,
    obtained_marks,
    score_percent,
    correct_count,
    incorrect_count,
    unanswered_count,
    results,
  };
};

const submitTopicExercises = async (topicId, submittedAnswers = [], subtopicId = null) => {
  const filter = {
    topic_id: topicId,
    status: 'published',
  };
  if (subtopicId) {
    filter.subtopic_id = subtopicId;
  }
  // Fetch questions including correct_answer for grading
  const questions = await ExerciseQuestion.find(filter)
    .select('+correct_answer')
    .sort({ order: 1, createdAt: 1 });

  if (!questions || questions.length === 0) {
    const error = new Error('No exercises found for this topic');
    error.statusCode = 404;
    throw error;
  }

  return {
    topic_id: topicId,
    subtopic_id: subtopicId || null,
    ...gradeExerciseQuestions(questions, submittedAnswers),
  };
};

const submitChapterExercises = async (chapterId, submittedAnswers = []) => {
  const topics = await Topic.find({ chapter_id: chapterId }).select('_id').lean();
  const topicIds = topics.map((t) => t._id);
  const questions = await ExerciseQuestion.find({
    topic_id: { $in: topicIds },
    status: 'published',
  })
    .select('+correct_answer')
    .sort({ order: 1, createdAt: 1 });

  if (!questions || questions.length === 0) {
    const error = new Error('No exercises found for this chapter');
    error.statusCode = 404;
    throw error;
  }

  return {
    chapter_id: chapterId,
    ...gradeExerciseQuestions(questions, submittedAnswers),
  };
};

const createExerciseQuestion = async (data) => {
  const { topic_id, question_text, options, correct_answer, positive_marks, explanation, order, status } = data;

  const topic = await Topic.findById(topic_id);
  if (!topic) {
    const error = new Error('Associated topic not found');
    error.statusCode = 404;
    throw error;
  }

  return await ExerciseQuestion.create({
    topic_id,
    subtopic_id: data.subtopic_id || null,
    question_text,
    options,
    correct_answer,
    positive_marks: positive_marks !== undefined ? Number(positive_marks) : 1,
    explanation: explanation || '',
    order: order || 0,
    status: status || 'published',
  });
};

const createBulkExerciseQuestions = async (topicId, questions = []) => {
  const topic = await Topic.findById(topicId);
  if (!topic) {
    const error = new Error('Associated topic not found');
    error.statusCode = 404;
    throw error;
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    const error = new Error('Questions array is required and must contain at least one question');
    error.statusCode = 400;
    throw error;
  }

  const existingCount = await ExerciseQuestion.countDocuments({ topic_id: topicId });
  const validatedDocs = [];

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const qNum = i + 1;

    if (!q.question_text || !q.question_text.trim()) {
      const error = new Error(`Question #${qNum}: Question text is required.`);
      error.statusCode = 400;
      throw error;
    }

    if (!Array.isArray(q.options) || q.options.length < 2) {
      const error = new Error(`Question #${qNum}: At least 2 options are required.`);
      error.statusCode = 400;
      throw error;
    }

    const validOptionLabels = q.options.map((o) => o.option_label);
    if (!q.correct_answer || !validOptionLabels.includes(q.correct_answer)) {
      const error = new Error(
        `Question #${qNum}: Valid correct answer must match one of the option labels (${validOptionLabels.join(', ')}).`
      );
      error.statusCode = 400;
      throw error;
    }

    validatedDocs.push({
      topic_id: topicId,
      subtopic_id: q.subtopic_id || null,
      question_text: q.question_text.trim(),
      options: q.options,
      correct_answer: q.correct_answer,
      positive_marks: q.positive_marks !== undefined ? Number(q.positive_marks) : 1,
      explanation: q.explanation ? q.explanation.trim() : '',
      order: q.order !== undefined ? Number(q.order) : existingCount + i + 1,
      status: q.status || 'published',
    });
  }

  return await ExerciseQuestion.insertMany(validatedDocs);
};

const updateExerciseQuestion = async (id, data) => {
  const updated = await ExerciseQuestion.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const error = new Error('Exercise question not found');
    error.statusCode = 404;
    throw error;
  }
  return updated;
};

const deleteExerciseQuestion = async (id) => {
  const deleted = await ExerciseQuestion.findByIdAndDelete(id);
  if (!deleted) {
    const error = new Error('Exercise question not found');
    error.statusCode = 404;
    throw error;
  }
  return deleted;
};

module.exports = {
  getTopicExercises,
  getChapterExercises,
  submitTopicExercises,
  submitChapterExercises,
  createExerciseQuestion,
  createBulkExerciseQuestions,
  updateExerciseQuestion,
  deleteExerciseQuestion,
};
