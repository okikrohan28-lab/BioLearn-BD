const PaymentTransaction = require('../models/PaymentTransaction');

/**
 * Abstract Creator in the Factory Method pattern for Payment Transactions.
 */
class PaymentCreator {
  buildTransactionPayload(_studentId, _subscription) {
    throw new Error('buildTransactionPayload() must be implemented by a concrete PaymentCreator');
  }

  async createTransaction(studentId, subscription) {
    const payload = this.buildTransactionPayload(studentId, subscription);
    return await PaymentTransaction.create(payload);
  }
}

class BkashDemoPaymentCreator extends PaymentCreator {
  buildTransactionPayload(studentId, subscription) {
    return {
      student_id: studentId,
      subscription_id: subscription._id,
      amount: subscription.fee,
      payment_method: 'bkash_demo',
      status: 'pending',
      is_demo: true,
    };
  }
}

class PaymentFactory {
  static getCreator(method = 'bkash_demo') {
    switch (method) {
      case 'bkash_demo':
      default:
        return new BkashDemoPaymentCreator();
    }
  }
}

module.exports = {
  PaymentCreator,
  BkashDemoPaymentCreator,
  PaymentFactory,
};
