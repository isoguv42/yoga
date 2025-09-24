import { z } from "zod";

const baseStudioSchema = z.object({
  id: z.string().uuid(),
  owner_id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  theme: z.record(z.unknown()),
  hero_media: z.record(z.unknown()).nullable(),
  published: z.boolean(),
  published_version: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const studioWithVersionSchema = baseStudioSchema.extend({
  versions: z
    .array(
      z.object({
        id: z.string().uuid(),
        version: z.number(),
        label: z.string().nullable(),
        description: z.string().nullable(),
        blocks: z.record(z.unknown()),
        ai_summary: z.string().nullable(),
        created_at: z.string(),
      }),
    )
    .default([]),
});

export type StudioWithVersions = z.infer<typeof studioWithVersionSchema>;

export const studioVersionWithSnapshotsSchema = z.object({
  id: z.string().uuid(),
  version: z.number(),
  html_snapshot: z.string().nullable(),
  css_snapshot: z.string().nullable(),
  blocks: z.record(z.unknown()),
  created_at: z.string(),
});

export type StudioVersionWithSnapshots = z.infer<typeof studioVersionWithSnapshotsSchema>;

