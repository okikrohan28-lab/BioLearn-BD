const exerciseService = require('../services/exercise.service');

const getTopicExercises = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { subtopicId } = req.query;
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const isAuthenticated = !!req.user;
    const exercises = await exerciseService.getTopicExercises(topicId, isAdmin, isAuthenticated, subtopicId || null);
    res.status(200).json({
      success: true,
      data: exercises,
    });
  } catch (error) {
    next(error);
  }
};

const getChapterExercises = async (req, res, next) => {
  try {
    const { chapterId } = req.params;
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const isAuthenticated = !!req.user;
    const exercises = await exerciseService.getChapterExercises(chapterId, isAdmin, isAuthenticated);
    res.status(200).json({
      success: true,
      data: exercises,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminTopicExercises = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const exercises = await exerciseService.getTopicExercises(topicId, true);
    res.status(200).json({
      success: true,
      data: exercises,
    });
  } catch (error) {
    next(error);
  }
};

const submitTopicExercises = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { answers, subtopicId } = req.body;
    const result = await exerciseService.submitTopicExercises(topicId, answers, subtopicId || null);
    res.status(200).json({
      success: true,
      message: 'Exercise evaluated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const submitChapterExercises = async (req, res, next) => {
  try {
    const { chapterId } = req.params;
    const { answers } = req.body;
    const result = await exerciseService.submitChapterExercises(chapterId, answers);
    res.status(200).json({
      success: true,
      message: 'Chapter exercise evaluated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createExercise = async (req, res, next) => {
  try {
    const question = await exerciseService.createExerciseQuestion(req.body);
    res.status(201).json({
      success: true,
      message: 'Exercise question created successfully',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

const createBulkExercises = async (req, res, next) => {
  try {
    const { topic_id, questions } = req.body;
    if (!topic_id) {
      return res.status(400).json({ success: false, message: 'topic_id is required' });
    }
    const created = await exerciseService.createBulkExerciseQuestions(topic_id, questions);
    res.status(201).json({
      success: true,
      message: `Successfully created ${created.length} exercise questions`,
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

const updateExercise = async (req, res, next) => {
  try {
    const updated = await exerciseService.updateExerciseQuestion(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Exercise question updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteExercise = async (req, res, next) => {
  try {
    await exerciseService.deleteExerciseQuestion(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Exercise question deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTopicExercises,
  getChapterExercises,
  getAdminTopicExercises,
  submitTopicExercises,
  submitChapterExercises,
  createExercise,
  createBulkExercises,
  updateExercise,
  deleteExercise,
};
