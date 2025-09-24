import { notFound } from "next/navigation";

import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { studioWithVersionSchema } from "@/lib/supabase/queries";

interface StudioPageProps {
  params: { slug: string };
}

export default async function StudioPage({ params }: StudioPageProps) {
  const { slug } = params;

  const supabase = await createServerSupabaseClient();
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
        versions:studio_versions!inner(version, label, description, blocks, ai_summary, created_at, id)
      `,
    )
    .eq("slug", slug)
    .order("version", { referencedTable: "studio_versions", ascending: false })
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    notFound();
  }

  const studio = studioWithVersionSchema.parse(data);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-16">
      <header className="space-y-4">
        <h1 className="text-4xl font-semibold text-[var(--ink)]">
          {studio.title}
        </h1>
        {studio.subtitle ? (
          <p className="max-w-2xl text-lg text-[var(--ink-muted)]">
            {studio.subtitle}
          </p>
        ) : null}
      </header>
      <section>
        <h2 className="text-lg font-semibold text-[var(--ink)]">Latest build</h2>
        {studio.versions.length === 0 ? (
          <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--ink-muted)]">
            No published layout yet. Use the studio builder to create your first version.
          </p>
        ) : (
          <pre className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 text-sm leading-relaxed text-[var(--ink-muted)]">
{JSON.stringify(studio.versions[0].blocks, null, 2)}
          </pre>
        )}
      </section>
    </div>
  );
}

