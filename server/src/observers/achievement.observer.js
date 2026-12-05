const eventBus = require('../events/eventBus');
const { evaluateAndGetAchievements } = require('../services/achievement.service');

/**
 * Observer that automatically evaluates and awards student achievements
 * whenever a quiz attempt is submitted.
 */
const registerAchievementObserver = () => {
  eventBus.subscribe('quiz:submitted', async ({ studentId }) => {
    if (!studentId) return;
    try {
      await evaluateAndGetAchievements(studentId);
    } catch (err) {
      console.warn('AchievementObserver warning:', err.message);
    }
  });
};

module.exports = { registerAchievementObserver };
