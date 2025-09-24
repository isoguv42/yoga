# Payments module

Scaffolding for Stripe and PayPal integrations:

- `stripe/` – Client factory and webhook handler skeleton. Wire this into Next.js API routes or serverless functions. Persist relevant events to Supabase (`class_bookings`, `payments` table once created).
- `paypal/` – Checkout creation/capture handlers using PayPal Server SDK. Replace handwritten request bodies with validated inputs before production.

Required environment variables:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_ENVIRONMENT` (`sandbox` | `live`, defaults to `sandbox`)

