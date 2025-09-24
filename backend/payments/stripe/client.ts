import Stripe from "stripe";

let stripeSingleton: Stripe | null = null;

function getStripeSecretKey() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "Missing STRIPE_SECRET_KEY. Add it to your environment before using the Stripe client.",
    );
  }

  return key;
}

export function getStripeClient() {
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(getStripeSecretKey(), {
      apiVersion: "2024-06-20",
      typescript: true,
    });
  }

  return stripeSingleton;
}

export type StripeWebhookEvent = Stripe.Event;

