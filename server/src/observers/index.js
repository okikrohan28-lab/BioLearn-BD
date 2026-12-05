const { registerAchievementObserver } = require('./achievement.observer');
const { registerSubscriptionObserver } = require('./subscription.observer');
const { registerCleanupObserver } = require('./cleanup.observer');

let initialized = false;

const registerObservers = () => {
  if (initialized) return;
  registerAchievementObserver();
  registerSubscriptionObserver();
  registerCleanupObserver();
  initialized = true;
};

module.exports = { registerObservers };
