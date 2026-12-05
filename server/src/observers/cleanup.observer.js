const fs = require('fs');
const path = require('path');
const eventBus = require('../events/eventBus');
const Subtopic = require('../models/Subtopic');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');

/**
 * Observer that performs cascading cleanup when topics, quizzes, or resources are deleted.
 */
const registerCleanupObserver = () => {
  eventBus.subscribe('topic:deleted', async ({ topicId }) => {
    if (topicId) {
      await Subtopic.deleteMany({ topic_id: topicId });
    }
  });

  eventBus.subscribe('quiz:deleted', async ({ quizId }) => {
    if (quizId) {
      await Question.deleteMany({ quiz_id: quizId });
      await QuizAttempt.deleteMany({ quiz_id: quizId });
    }
  });

  eventBus.subscribe('resource:deleted', async ({ resource }) => {
    if (resource?.file_url && resource.file_url.startsWith('/uploads/resources/')) {
      try {
        const localPath = path.join(__dirname, '../../', resource.file_url);
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
        }
      } catch (err) {
        console.warn('Could not unlink resource file:', err.message);
      }
    }
  });
};

module.exports = { registerCleanupObserver };
