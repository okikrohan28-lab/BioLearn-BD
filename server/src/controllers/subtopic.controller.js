const contentService = require('../services/content.service');

const getSubtopics = async (req, res, next) => {
  try {
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const filter = isAdmin ? {} : { status: 'published' };
    if (req.query.topicId) {
      filter.topic_id = req.query.topicId;
    }
    const subtopics = await contentService.getSubtopics(filter);
    res.status(200).json({
      success: true,
      data: subtopics,
    });
  } catch (error) {
    next(error);
  }
};

const getSubtopicById = async (req, res, next) => {
  try {
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const filter = isAdmin ? {} : { status: 'published' };
    const subtopic = await contentService.getSubtopicById(req.params.id, filter);
    res.status(200).json({
      success: true,
      data: subtopic,
    });
  } catch (error) {
    next(error);
  }
};

const createSubtopic = async (req, res, next) => {
  try {
    const subtopic = await contentService.createSubtopic(req.body);
    res.status(201).json({
      success: true,
      message: 'Subtopic created successfully',
      data: subtopic,
    });
  } catch (error) {
    next(error);
  }
};

const updateSubtopic = async (req, res, next) => {
  try {
    const subtopic = await contentService.updateSubtopic(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Subtopic updated successfully',
      data: subtopic,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSubtopic = async (req, res, next) => {
  try {
    await contentService.deleteSubtopic(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Subtopic deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubtopics,
  getSubtopicById,
  createSubtopic,
  updateSubtopic,
  deleteSubtopic,
};
