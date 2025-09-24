import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { studioWithVersionSchema } from "@/lib/supabase/queries";

interface RouteContext {
  params: { slug: string };
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const supabase = await createClient();

  const { data, error } = await supabase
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
    .eq("slug", params.slug)
    .order("version", { referencedTable: "studio_versions", ascending: false })
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Studio not found" }, { status: 404 });
  }

  const studio = studioWithVersionSchema.parse(data);

  return NextResponse.json(studio);
}

