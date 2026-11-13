// Signs server-to-server callback URLs so only links we generated are accepted.
async function hmacHex(message: string): Promise<string> {
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function signCallback(scope: string, id: string): Promise<string> {
  return hmacHex(`${scope}:${id}`);
}

export async function verifyCallback(scope: string, id: string, sig: string | null): Promise<boolean> {
  if (!id || !sig) return false;
  return (await hmacHex(`${scope}:${id}`)) === sig;
}
