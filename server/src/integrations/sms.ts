import { env } from "../config/env";

export type SmsSendResult = {
  provider: string;
  configured: boolean;
  delivered: boolean;
  messageId?: string;
  message: string;
};

export interface SmsProvider {
  name: string;
  isConfigured(): boolean;
  sendOtp(phoneE164: string, code: string): Promise<SmsSendResult>;
}

class NoneSmsProvider implements SmsProvider {
  name = "none";
  isConfigured() { return false; }
  async sendOtp(): Promise<SmsSendResult> {
    return {
      provider: this.name,
      configured: false,
      delivered: false,
      message: "SMS provider is not configured. Set SMS_PROVIDER and provider credentials.",
    };
  }
}

// DEV-ONLY adapter. Never use for production. Enabled only when SMS_PROVIDER=dev.
class DevSmsProvider implements SmsProvider {
  name = "dev";
  isConfigured() { return env.NODE_ENV !== "production"; }
  async sendOtp(phoneE164: string, _code: string): Promise<SmsSendResult> {
    if (env.NODE_ENV === "production") {
      return { provider: this.name, configured: false, delivered: false, message: "Dev SMS provider is disabled in production." };
    }
    // Do NOT log or return the OTP. Delivery is simulated for local development only.
    return {
      provider: this.name,
      configured: true,
      delivered: true,
      message: `DEV ONLY: OTP generated for ${phoneE164}. No real SMS was sent. Use server logs/database only in local dev if explicitly enabled.`,
    };
  }
}

class TwilioSmsProvider implements SmsProvider {
  name = "twilio";
  isConfigured() {
    return Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM_NUMBER);
  }
  async sendOtp(phoneE164: string, code: string): Promise<SmsSendResult> {
    if (!this.isConfigured()) {
      return { provider: this.name, configured: false, delivered: false, message: "Twilio is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER." };
    }
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(env.TWILIO_ACCOUNT_SID)}/Messages.json`;
    const body = new URLSearchParams({
      To: phoneE164,
      From: env.TWILIO_FROM_NUMBER,
      Body: `AgriShare verification code: ${code}. It expires in 10 minutes. Do not share this code.`,
    });
    const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString("base64");
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        provider: this.name,
        configured: true,
        delivered: false,
        message: `Twilio SMS failed: ${data?.message || res.statusText}`,
      };
    }
    return {
      provider: this.name,
      configured: true,
      delivered: true,
      messageId: data?.sid,
      message: "OTP SMS sent.",
    };
  }
}

export const getSmsProvider = (): SmsProvider => {
  switch (env.SMS_PROVIDER) {
    case "twilio":
      return new TwilioSmsProvider();
    case "dev":
      return new DevSmsProvider();
    default:
      return new NoneSmsProvider();
  }
};
