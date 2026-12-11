import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rateLimit";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/ApiError";
import { getPaymentProvider } from "../../integrations/payments";
import { z } from "zod";
import { validateBody } from "../../middleware/validate";

const router = Router();

const createOrderSchema = z.object({
  amountPaise: z.number().int().positive().max(10_000_000),
  receipt: z.string().trim().min(1).max(64),
  purpose: z.enum(["wallet_topup", "booking"]).optional(),
});

router.get(
  "/status",
  asyncHandler(async (_req, res) => {
    const provider = getPaymentProvider();
    res.json({
      provider: provider.name,
      configured: provider.isConfigured(),
      message: provider.isConfigured()
        ? "Payment provider is configured. Complete server-side order + webhook verification before enabling production payments."
        : "Payment provider is NOT configured. Set RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET (and webhook secret) before accepting real payments.",
    });
  }),
);

router.post(
  "/orders",
  requireAuth,
  rateLimit(20, 15 * 60_000),
  validateBody(createOrderSchema),
  asyncHandler(async (req, res) => {
    const provider = getPaymentProvider();
    if (!provider.isConfigured()) {
      throw new ApiError(
        "payments.notConfigured",
        "Payment provider is not configured. Real payments cannot be created.",
        503,
      );
    }
    // Never mark payment successful here; only create provider order.
    const order = await provider.createOrder({
      amountPaise: req.body.amountPaise,
      receipt: req.body.receipt,
      notes: { purpose: req.body.purpose ?? "wallet_topup", userId: String(req.user?.id ?? "") },
    });
    res.status(201).json(order);
  }),
);

// Webhook must be signature-verified and idempotent. Without provider config/SDK we reject.
router.post(
  "/webhook/razorpay",
  asyncHandler(async (req, res) => {
    const provider = getPaymentProvider();
    const signature = String(req.header("x-razorpay-signature") ?? "");
    const raw = (req as typeof req & { rawBody?: string }).rawBody;
    const payload = raw ?? JSON.stringify(req.body ?? {});
    if (!provider.isConfigured()) {
      throw new ApiError("payments.notConfigured", "Payment webhook cannot be verified: provider not configured.", 503);
    }
    const ok = provider.verifyWebhookSignature(payload, signature);
    if (!ok) {
      throw new ApiError("payments.invalidWebhookSignature", "Invalid payment webhook signature.", 400);
    }
    // TODO when DB schema/payment tables are added: record event idempotently, reconcile order, update booking/wallet in transaction.
    res.status(202).json({ received: true, reconciled: false, message: "Signature verified path requires full payment persistence implementation." });
  }),
);

export { router as paymentsRoutes };
