import { createClient } from "@/lib/supabase/browser";
import type { Studio, StudioWithVersions } from "@/lib/api/types";
import type { StudioVersionWithSnapshots } from "@/lib/supabase/queries";

const SNAPSHOT_FIELDS = "id, version, html_snapshot, css_snapshot, blocks, created_at";

export async function fetchStudios(scope: "public" | "mine" = "public") {
  const client = createClient();
  const { data, error } = await client
    .from("studios")
    .select(
      "id, owner_id, slug, title, subtitle, theme, hero_media, published, published_version, created_at, updated_at",
    )
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) {
    throw error;
  }

  const filtered = scope === "mine" ? data : data.filter(({ published }) => published);
  return filtered as Studio[];
}

export async function fetchStudioBySlug(slug: string) {
  const client = createClient();
  const { data, error } = await client
    .from("studios")
    .select(
      `
        id,
        owner_id,
        slug,
        title,
        subtitle,
        theme,
        hero_media,
        published,
        published_version,
        created_at,
        updated_at,
        versions:studio_versions(version, label, description, blocks, ai_summary, created_at, id)
      `,
    )
    .eq("slug", slug)
    .order("version", {
      referencedTable: "studio_versions",
      ascending: false,
    })
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as StudioWithVersions | null;
}

export async function fetchLatestStudioVersion(studioId: string) {
  const client = createClient();
  const { data, error } = await client
    .from("studio_versions")
    .select(SNAPSHOT_FIELDS)
    .eq("studio_id", studioId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as StudioVersionWithSnapshots | null;
}

export async function saveStudioSnapshot(
  studioId: string,
  payload: {
    html: string;
    css: string;
    blocks: Record<string, unknown>;
  },
) {
  const client = createClient();
  const { error } = await client
    .from("studio_versions")
    .insert({
      studio_id: studioId,
      blocks: payload.blocks,
      html_snapshot: payload.html,
      css_snapshot: payload.css,
    });

  if (error) {
    throw error;
  }
}

