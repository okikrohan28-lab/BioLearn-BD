const EventEmitter = require('events');

/**
 * Central Subject / Event Bus implementing the Observer pattern.
 * Services emit domain events; Observers subscribe and react without tight coupling.
 */
class AppEventBus extends EventEmitter {
  constructor() {
    super();
    this.asyncHandlers = new Map();
  }

  subscribe(eventName, handler) {
    this.on(eventName, handler);
    if (!this.asyncHandlers.has(eventName)) {
      this.asyncHandlers.set(eventName, []);
    }
    this.asyncHandlers.get(eventName).push(handler);
  }

  notify(eventName, payload) {
    this.emit(eventName, payload);
  }

  async notifyAndCollect(eventName, payload) {
    const handlers = this.asyncHandlers.get(eventName) || [];
    const results = [];
    for (const handler of handlers) {
      results.push(await handler(payload));
    }
    return results;
  }
}

module.exports = new AppEventBus();
