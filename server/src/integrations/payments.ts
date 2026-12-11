import { env } from "../config/env";

export type PaymentProviderName = "razorpay" | "mock" | "none";

export type PaymentOrder = {
  provider: PaymentProviderName;
  orderId: string;
  amountPaise: number;
  currency: "INR";
  receipt: string;
  status: "created";
};

export type PaymentProvider = {
  name: PaymentProviderName;
  isConfigured(): boolean;
  createOrder(input: { amountPaise: number; receipt: string; notes?: Record<string, string> }): Promise<PaymentOrder>;
  verifyWebhookSignature(payload: string, signature: string): boolean;
};

export class UnconfiguredPaymentProvider implements PaymentProvider {
  name: PaymentProviderName = "none";
  isConfigured() { return false; }
  async createOrder(): Promise<PaymentOrder> {
    throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");
  }
  verifyWebhookSignature(): boolean { return false; }
}

export class RazorpayPaymentProvider implements PaymentProvider {
  name: PaymentProviderName = "razorpay";
  isConfigured() {
    return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
  }
  async createOrder(input: { amountPaise: number; receipt: string; notes?: Record<string, string> }): Promise<PaymentOrder> {
    if (!this.isConfigured()) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");
    // Real implementation: call Razorpay Orders API using server-side secret.
    // Not executed here without credentials/network dependency; kept as explicit adapter boundary.
    throw new Error("RAZORPAY_SDK_NOT_INSTALLED_OR_NOT_CONFIGURED");
  }
  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!env.RAZORPAY_WEBHOOK_SECRET) return false;
    // Real implementation must use HMAC SHA256 with webhook secret.
    // Placeholder returns false to avoid falsely accepting webhooks.
    void payload; void signature;
    return false;
  }
}

export const getPaymentProvider = (): PaymentProvider => {
  if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) return new RazorpayPaymentProvider();
  return new UnconfiguredPaymentProvider();
};
