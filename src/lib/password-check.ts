/**
 * Check if a password has been found in known data breaches
 * using the HaveIBeenPwned k-anonymity API.
 * Only the first 5 characters of the SHA-1 hash are sent — fully privacy-safe.
 */
export async function isPasswordLeaked(password: string): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-1", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();

    const prefix = hashHex.slice(0, 5);
    const suffix = hashHex.slice(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    if (!response.ok) return false; // fail open — don't block signup on API errors

    const text = await response.text();
    return text.split("\n").some((line) => line.startsWith(suffix));
  } catch {
    return false; // fail open
  }
}
