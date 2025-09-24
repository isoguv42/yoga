# Notifications module

This folder contains scaffolding for outbound instructor/student messaging.

- `email/` – Draft integration surface for EmailJS, Resend, AWS SES, etc.
- `push/` – Placeholder for Firebase Cloud Messaging or Expo push notifications.

All senders validate payloads with `zod` before queueing events. Implementations should write delivery receipts back to Supabase (`notifications` table) to keep dashboards in sync.

