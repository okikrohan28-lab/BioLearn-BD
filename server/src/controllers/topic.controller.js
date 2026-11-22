const contentService = require('../services/content.service');
const Subscription = require('../models/Subscription');

const getTopics = async (req, res, next) => {
  try {
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const filter = isAdmin ? {} : { status: 'published' };
    if (req.query.chapterId) {
      filter.chapter_id = req.query.chapterId;
    }
    const topics = await contentService.getTopics(filter);
    res.status(200).json({
      success: true,
      data: topics,
    });
  } catch (error) {
    next(error);
  }
};

const getTopicById = async (req, res, next) => {
  try {
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const filter = isAdmin ? {} : { status: 'published' };
    const topic = await contentService.getTopicById(req.params.id, filter);

    const isPremium = topic.access_level === 'premium' || (topic.is_free === false && topic.access_level !== 'student');
    const isStudentRequired = topic.access_level === 'student';

    if (!isAdmin) {
      if (isPremium) {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            requires_login: true,
            is_premium: true,
            message: 'Please log in to your account. This topic requires an active BioLearn BD Premium subscription.',
          });
        }
        const activeSub = await Subscription.findOne({
          student_id: req.user._id,
          status: 'active',
          end_date: { $gt: new Date() },
        });
        if (!activeSub) {
          return res.status(403).json({
            success: false,
            requires_login: false,
            is_premium: true,
            message: 'This topic requires an active BioLearn BD Premium subscription.',
          });
        }
      } else if (isStudentRequired) {
        if (!req.user) {
          return res.status(401).json({
            success: false,
            requires_login: true,
            is_premium: false,
            message: 'Log in to your BioLearn BD account to access this topic.',
          });
        }
      }
    }

    res.status(200).json({
      success: true,
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

const createTopic = async (req, res, next) => {
  try {
    const topic = await contentService.createTopic(req.body);
    res.status(201).json({
      success: true,
      message: 'Topic created successfully',
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

const updateTopic = async (req, res, next) => {
  try {
    const topic = await contentService.updateTopic(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Topic updated successfully',
      data: topic,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTopic = async (req, res, next) => {
  try {
    await contentService.deleteTopic(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Topic deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
};
