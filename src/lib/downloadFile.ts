// Forces a real file download even inside sandboxed preview iframes,
// where Chrome blocks plain anchor-initiated downloads.
export async function downloadFile(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  } catch {
    // Last resort: open in a new tab so the user can save it manually.
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
