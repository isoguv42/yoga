import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  const searchParams = request.nextUrl.searchParams;
  const ownerOnly = searchParams.get("scope") === "mine";

  let query = supabase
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
        updated_at
      `,
    )
    .order("updated_at", { ascending: false })
    .limit(20);

  if (!ownerOnly) {
    query = query.eq("published", true);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const body = await request.json();

  const { data, error } = await supabase.from("studios").insert(body).select("*").single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data }, { status: 201 });
}

