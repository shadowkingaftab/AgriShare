/**
 * Mock payment provider for development and testing.
 * Simulates payment gateway responses without external dependencies.
 */
export const MockProvider = {
  createPayment: () => Promise.resolve({ id: "mock_payment_id", status: "pending" }),
  verifyPayment: () => Promise.resolve({ status: "verified" }),
  refundPayment: () => Promise.resolve({ status: "refunded" }),
};