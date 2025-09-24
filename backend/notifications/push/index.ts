import { z } from "zod";

const pushPayloadSchema = z.object({
  tokens: z.array(z.string()),
  title: z.string(),
  body: z.string(),
  data: z.record(z.string(), z.unknown()).default({}),
});

export type PushPayload = z.infer<typeof pushPayloadSchema>;

export async function sendPushNotification(payload: PushPayload) {
  const data = pushPayloadSchema.parse(payload);

  // TODO: integrate with Firebase Cloud Messaging or Expo.
  console.info("Push notification queued", data);
}

