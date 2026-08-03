import { supabase } from "@/integrations/supabase/client";

/**
 * Extracts the object path inside a bucket from a Supabase storage URL.
 * Handles both public (`/object/public/<bucket>/...`) and authenticated
 * (`/object/<bucket>/...`) URL shapes. Returns the input unchanged if it
 * already looks like a bare path.
 */
export function storagePathFromUrl(url: string, bucket: string): string {
  if (!url) return url;
  if (!url.startsWith("http")) return url.replace(new RegExp(`^${bucket}/`), "");
  const marker = `/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  return decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
}

/** Creates a signed URL for a private bucket object (path or full URL input). */
export async function signStorageUrl(
  bucket: string,
  urlOrPath: string | null | undefined,
  expiresIn = 3600,
): Promise<string | null> {
  if (!urlOrPath) return null;
  const path = storagePathFromUrl(urlOrPath, bucket);
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}

/** Batch variant. Falls back to the original value when signing fails. */
export async function signStorageUrls(
  bucket: string,
  urls: string[],
  expiresIn = 3600,
): Promise<string[]> {
  if (!urls?.length) return [];
  const paths = urls.map((u) => storagePathFromUrl(u, bucket));
  const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, expiresIn);
  if (!data) return urls;
  return data.map((d, i) => d.signedUrl || urls[i]);
}
