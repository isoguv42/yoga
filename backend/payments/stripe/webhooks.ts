import type { NextApiRequest, NextApiResponse } from "next";
import Stripe from "stripe";

import { getStripeClient } from "./client";

function getWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error("Missing STRIPE_WEBHOOK_SECRET environment variable.");
  }

  return secret;
}

export async function handleStripeWebhook(req: NextApiRequest, res: NextApiResponse) {
  const stripe = getStripeClient();
  const signature = req.headers["stripe-signature"];

  if (!signature || typeof signature !== "string") {
    return res.status(400).json({ error: "Missing stripe-signature header" });
  }

  const rawBody = (req as any).rawBody ?? req.body;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, getWebhookSecret());
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: `Webhook signature verification failed: ${err.message}` });
  }

  switch (event.type) {
    case "payment_intent.succeeded":
    case "checkout.session.completed":
    case "customer.subscription.created":
    case "invoice.payment_failed":
      // TODO: persist event to Supabase and trigger relevant updates.
      break;
    default:
      break;
  }

  return res.status(200).json({ received: true });
}

