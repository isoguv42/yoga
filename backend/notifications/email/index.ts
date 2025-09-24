import { z } from "zod";

const emailPayloadSchema = z.object({
  to: z.string().email(),
  template: z.string(),
  subject: z.string(),
  variables: z.record(z.string(), z.unknown()).default({}),
});

export type EmailPayload = z.infer<typeof emailPayloadSchema>;

export async function sendEmail(payload: EmailPayload) {
  const data = emailPayloadSchema.parse(payload);

  // TODO: integrate with EmailJS, Resend, or another provider.
  console.info("Email queued", data);
}

