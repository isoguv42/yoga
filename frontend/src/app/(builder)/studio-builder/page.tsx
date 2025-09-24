import StudioBuilderClient from "./studio-builder-client";
import { fetchLatestStudioVersion } from "@/lib/api/studios";

export default async function StudioBuilderPage() {
  const studioId = "3df6d527-b73b-4e7c-9b3a-08d38b4d9a8e";
  const latestVersion = await fetchLatestStudioVersion(studioId);

  return (
    <StudioBuilderClient
      studioId={studioId}
      initialHtml={latestVersion?.html_snapshot ?? "<section class='builder-hero'>Start editing</section>"}
      initialCss={latestVersion?.css_snapshot ?? ".builder-hero { padding: 3rem; background: white; }"}
      initialBlocks={latestVersion?.blocks ?? {}}
    />
  );
}
