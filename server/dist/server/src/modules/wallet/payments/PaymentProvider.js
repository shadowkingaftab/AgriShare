"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentProvider = void 0;
/**
 * Payment provider interface for third-party payment integrations.
 * Implementations should handle payment gateway integration (Stripe, Razorpay, etc.).
 */
exports.PaymentProvider = {
    createPayment: () => Promise.resolve({}),
    verifyPayment: () => Promise.resolve({}),
    refundPayment: () => Promise.resolve({}),
};
