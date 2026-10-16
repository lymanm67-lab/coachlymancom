import * as tus from "tus-js-client";
import { supabase } from "@/integrations/supabase/client";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const BUCKET = "podcastos-media";

/** Files above this size use resumable (TUS) uploads. */
const RESUMABLE_THRESHOLD = 40 * 1024 * 1024;

/**
 * Uploads a file to the PodcastOS media bucket.
 * Large files use resumable chunked uploads so multi-hundred-MB
 * recordings do not stall on a single HTTP request.
 */
/** Largest single piece; storage caps one file at 5 GB. */
export const PART_SIZE = 4.5 * 1024 * 1024 * 1024;

/** Storage path for piece N (1-based). Piece 1 keeps the original path. */
export const partPath = (path: string, n: number) => (n === 1 ? path : `${path}.part${n}`);

/**
 * Uploads a file. Files over 5 GB are cut into byte pieces under 5 GB,
 * saved as path, path.part2, path.part3...; the export server joins them.
 */
export async function uploadPodcastFile(
  file: File,
  path: string,
  onProgress?: (fraction: number) => void,
): Promise<void> {
  if (file.size <= PART_SIZE) return uploadOne(file, path, file.type, onProgress);
  const count = Math.ceil(file.size / PART_SIZE);
  for (let i = 0; i < count; i++) {
    const start = i * PART_SIZE;
    const blob = file.slice(start, Math.min(file.size, start + PART_SIZE));
    await uploadOne(blob, partPath(path, i + 1), file.type, (f) =>
      onProgress?.((start + f * blob.size) / file.size),
    );
  }
}

async function uploadOne(
  file: Blob,
  path: string,
  type: string,
  onProgress?: (fraction: number) => void,
): Promise<void> {
  if (file.size < RESUMABLE_THRESHOLD) {
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: type || "application/octet-stream",
        upsert: false,
      });
    if (error) throw new Error(error.message);
    onProgress?.(1);
    return;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("You must be signed in to upload.");

  await new Promise<void>((resolve, reject) => {
    const upload = new tus.Upload(file, {
      // Direct storage host is required for large resumable uploads.
      endpoint: `${SUPABASE_URL.replace(".supabase.co", ".storage.supabase.co")}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 6000, 12000, 24000],
      headers: {
        authorization: `Bearer ${token}`,
        "x-upsert": "false",
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: {
        bucketName: BUCKET,
        objectName: path,
        contentType: type || "application/octet-stream",
        cacheControl: "3600",
      },
      onError: (err) => reject(new Error(err.message || "Upload failed")),
      onProgress: (sent, total) => {
        if (total > 0) onProgress?.(sent / total);
      },
      onSuccess: () => resolve(),
    });

    upload.findPreviousUploads().then((previous) => {
      if (previous.length) upload.resumeFromPreviousUpload(previous[0]);
      upload.start();
    });
  });
}
