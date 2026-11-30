const StudentAchievement = require('../models/StudentAchievement');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');

// Standard Predefined Badges Catalog
const BADGES_CATALOG = [
  {
    badge_id: 'first_quiz',
    title: 'First Step into Biology',
    description: 'Complete and submit your first biology quiz assessment.',
    icon: 'award',
    category: 'quiz',
    target: 1,
  },
  {
    badge_id: 'perfect_score',
    title: 'Flawless Botanist',
    description: 'Score a perfect 100% on any biology quiz.',
    icon: 'star',
    category: 'score',
    target: 1,
  },
  {
    badge_id: 'quiz_explorer',
    title: 'Cellular Explorer',
    description: 'Complete 5 biology quizzes across any topics or chapters.',
    icon: 'compass',
    category: 'milestone',
    target: 5,
  },
  {
    badge_id: 'dedicated_learner',
    title: 'Biology Scholar',
    description: 'Demonstrate dedication by completing 10 quizzes.',
    icon: 'book-open',
    category: 'milestone',
    target: 10,
  },
  {
    badge_id: 'weekly_challenger',
    title: 'Arena Champion',
    description: 'Complete a timed Weekly Challenge model test.',
    icon: 'trophy',
    category: 'challenge',
    target: 1,
  },
  {
    badge_id: 'chapter_master',
    title: 'Chapter Conqueror',
    description: 'Complete all topic quizzes within an entire curriculum chapter.',
    icon: 'layers',
    category: 'chapter',
    target: 1,
  },
  {
    badge_id: 'high_achiever',
    title: 'Distinction Marks',
    description: 'Score 80% or higher on at least 3 distinct quizzes.',
    icon: 'zap',
    category: 'score',
    target: 3,
  },
  {
    badge_id: 'speedy_biologist',
    title: 'Rapid Cytologist',
    description: 'Submit a quiz scoring 80%+ marks with zero unanswered items.',
    icon: 'sparkles',
    category: 'quiz',
    target: 1,
  },
];

/**
 * Evaluate achievements for a student based on real MongoDB data
 * and persist newly unlocked achievements safely.
 */
const evaluateAndGetAchievements = async (studentId) => {
  // 1. Fetch all submitted attempts with quiz details
  const [attempts, existingEarnedList, chapters, topics, allQuizzes] = await Promise.all([
    QuizAttempt.find({ student_id: studentId, status: 'submitted' })
      .populate('quiz_id')
      .lean(),
    StudentAchievement.find({ student_id: studentId }).lean(),
    Chapter.find({ status: 'published' }).lean(),
    Topic.find({ status: 'published' }).lean(),
    Quiz.find({ status: 'published' }).lean(),
  ]);

  // Index already earned badges by badge_id
  const earnedMap = {};
  existingEarnedList.forEach((a) => {
    earnedMap[a.badge_id] = a;
  });

  // Calculate student statistics
  const totalSubmitted = attempts.length;
  const perfectScores = attempts.filter((a) => a.score === 100);
  const highScores = attempts.filter((a) => (a.score || 0) >= 80);
  const weeklyChallengesCompleted = attempts.filter(
    (a) => a.quiz_id && a.quiz_id.quiz_type === 'weekly'
  );
  const speedyAttempts = attempts.filter(
    (a) => (a.score || 0) >= 80 && (a.unanswered_count === 0 || a.unanswered_count === undefined)
  );

  // Chapter master check: check if all topic quizzes in any chapter are submitted
  const completedQuizIds = new Set(
    attempts.map((a) => (a.quiz_id?._id || a.quiz_id)?.toString()).filter(Boolean)
  );

  let chapterMasterCompleted = false;
  for (const ch of chapters) {
    const chTopics = topics.filter((t) => t.chapter_id.toString() === ch._id.toString());
    if (chTopics.length > 0) {
      const chQuizzes = allQuizzes.filter(
        (q) => q.quiz_type === 'topic' && chTopics.some((t) => t._id.toString() === q.topic_id?.toString())
      );
      if (chQuizzes.length > 0 && chQuizzes.every((q) => completedQuizIds.has(q._id.toString()))) {
        chapterMasterCompleted = true;
        break;
      }
    }
  }

  // Evaluate each badge in the catalog
  const badgesToAward = [];
  const processedBadges = [];

  for (const item of BADGES_CATALOG) {
    let isEligible = false;
    let currentProgress = 0;

    switch (item.badge_id) {
      case 'first_quiz':
        currentProgress = Math.min(totalSubmitted, item.target);
        isEligible = totalSubmitted >= 1;
        break;
      case 'perfect_score':
        currentProgress = Math.min(perfectScores.length, item.target);
        isEligible = perfectScores.length >= 1;
        break;
      case 'quiz_explorer':
        currentProgress = Math.min(totalSubmitted, item.target);
        isEligible = totalSubmitted >= 5;
        break;
      case 'dedicated_learner':
        currentProgress = Math.min(totalSubmitted, item.target);
        isEligible = totalSubmitted >= 10;
        break;
      case 'weekly_challenger':
        currentProgress = Math.min(weeklyChallengesCompleted.length, item.target);
        isEligible = weeklyChallengesCompleted.length >= 1;
        break;
      case 'chapter_master':
        currentProgress = chapterMasterCompleted ? 1 : 0;
        isEligible = chapterMasterCompleted;
        break;
      case 'high_achiever':
        currentProgress = Math.min(highScores.length, item.target);
        isEligible = highScores.length >= 3;
        break;
      case 'speedy_biologist':
        currentProgress = Math.min(speedyAttempts.length, item.target);
        isEligible = speedyAttempts.length >= 1;
        break;
      default:
        break;
    }

    const alreadyEarned = earnedMap[item.badge_id];

    // If eligible and not recorded yet, queue for persistence
    if (isEligible && !alreadyEarned) {
      badgesToAward.push({
        student_id: studentId,
        badge_id: item.badge_id,
        title: item.title,
        description: item.description,
        icon: item.icon,
        category: item.category,
        earned_at: new Date(),
      });
    }

    const percentage = Math.min(100, Math.round((currentProgress / item.target) * 100));

    processedBadges.push({
      badge_id: item.badge_id,
      title: item.title,
      description: item.description,
      icon: item.icon,
      category: item.category,
      is_unlocked: !!alreadyEarned || isEligible,
      earned_at: alreadyEarned?.earned_at || (isEligible ? new Date() : null),
      progress: {
        current: currentProgress,
        target: item.target,
        percentage,
      },
    });
  }

  // Persist newly awarded badges safely
  if (badgesToAward.length > 0) {
    for (const b of badgesToAward) {
      try {
        await StudentAchievement.findOneAndUpdate(
          { student_id: studentId, badge_id: b.badge_id },
          { $setOnInsert: b },
          { upsert: true, new: true }
        );
      } catch (err) {
        // Unique index collision ignored safely
      }
    }
  }

  const unlockedCount = processedBadges.filter((b) => b.is_unlocked).length;

  return {
    summary: {
      total_badges: BADGES_CATALOG.length,
      unlocked_count: unlockedCount,
      locked_count: BADGES_CATALOG.length - unlockedCount,
      completion_percentage: Math.round((unlockedCount / BADGES_CATALOG.length) * 100),
    },
    badges: processedBadges,
  };
};

module.exports = {
  BADGES_CATALOG,
  evaluateAndGetAchievements,
};
