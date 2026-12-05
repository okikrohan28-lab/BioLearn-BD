const eventBus = require('../events/eventBus');
const subscriptionService = require('../services/subscription.service');

/**
 * Observer that activates a student's Premium subscription
 * whenever a payment is confirmed.
 */
const registerSubscriptionObserver = () => {
  eventBus.subscribe('payment:confirmed', async ({ subscriptionId }) => {
    if (!subscriptionId) return null;
    return await subscriptionService.activateSubscription(subscriptionId);
  });
};

module.exports = { registerSubscriptionObserver };
