const Quiz = require('../models/Quiz');
const Topic = require('../models/Topic');
const Subtopic = require('../models/Subtopic');

/**
 * Abstract Creator/Resolver in the Factory Method pattern for Quiz Question Scoping.
 */
class QuizScopeResolver {
  async resolveQuizIds(quiz) {
    return [quiz._id];
  }
}

class SubtopicQuizResolver extends QuizScopeResolver {
  async resolveQuizIds(quiz) {
    const quizIds = [quiz._id];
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
    return quizIds;
  }
}

class TopicQuizResolver extends QuizScopeResolver {
  async resolveQuizIds(quiz) {
    const quizIds = [quiz._id];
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
    return quizIds;
  }
}

class ChapterQuizResolver extends QuizScopeResolver {
  async resolveQuizIds(quiz) {
    const quizIds = [quiz._id];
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
    return quizIds;
  }
}

class WeeklyQuizResolver extends QuizScopeResolver {}

class QuizScopeFactory {
  static getResolver(quizType) {
    switch (quizType) {
      case 'subtopic':
        return new SubtopicQuizResolver();
      case 'topic':
        return new TopicQuizResolver();
      case 'chapter':
        return new ChapterQuizResolver();
      case 'weekly':
      default:
        return new WeeklyQuizResolver();
    }
  }
}

module.exports = {
  QuizScopeResolver,
  SubtopicQuizResolver,
  TopicQuizResolver,
  ChapterQuizResolver,
  WeeklyQuizResolver,
  QuizScopeFactory,
};
