import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

const payloadSchema = z.object({
  html: z.string().min(1),
  css: z.string().default(""),
  blocks: z.record(z.string(), z.unknown()).default({}),
});

export async function POST(
  request: Request,
  { params }: { params: { studioId: string } },
) {
  const body = await request.json();
  const parsed = payloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { studioId } = params;
  const supabase = await createClient();

  const {
    data: authData,
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: studio, error: studioError } = await supabase
    .from("studios")
    .select("id")
    .eq("id", studioId)
    .maybeSingle();

  if (studioError) {
    return NextResponse.json({ error: studioError.message }, { status: 500 });
  }

  if (!studio) {
    return NextResponse.json({ error: "Studio not found" }, { status: 404 });
  }

  const { data: latestVersion, error: versionError } = await supabase
    .from("studio_versions")
    .select("version")
    .eq("studio_id", studioId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (versionError && versionError.code !== "PGRST116") {
    return NextResponse.json({ error: versionError.message }, { status: 500 });
  }

  const nextVersion = (latestVersion?.version ?? 0) + 1;

  const insertPayload = {
    studio_id: studioId,
    version: nextVersion,
    label: `Auto ${new Date().toISOString()}`,
    blocks: parsed.data.blocks,
    html_snapshot: parsed.data.html,
    css_snapshot: parsed.data.css,
    created_by: authData.user.id,
  };

  const { data: inserted, error: insertError } = await supabase
    .from("studio_versions")
    .insert(insertPayload)
    .select("id, version, html_snapshot, css_snapshot, blocks")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const { error: updateError } = await supabase
    .from("studios")
    .update({ published_version: inserted.version, published: true })
    .eq("id", studioId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({
    success: true,
    version: inserted.version,
    html: inserted.html_snapshot,
    css: inserted.css_snapshot ?? "",
    blocks: inserted.blocks ?? {},
  });
}

