/**
 * Payment provider interface for third-party payment integrations.
 * Implementations should handle payment gateway integration (Stripe, Razorpay, etc.).
 */
export const PaymentProvider = {
  createPayment: () => Promise.resolve({}),
  verifyPayment: () => Promise.resolve({}),
  refundPayment: () => Promise.resolve({}),
};