import { createClient } from "@supabase/supabase-js";

function getSupabaseServiceClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for storage uploader.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function uploadToBucket(
  bucket: string,
  path: string,
  file: Buffer,
  options?: { contentType?: string },
) {
  const client = getSupabaseServiceClient();
  const { error } = await client.storage.from(bucket).upload(path, file, {
    contentType: options?.contentType,
    upsert: true,
  });

  if (error) {
    throw error;
  }
}

export async function removeFromBucket(bucket: string, paths: string[]) {
  const client = getSupabaseServiceClient();
  const { error } = await client.storage.from(bucket).remove(paths);

  if (error) {
    throw error;
  }
}
