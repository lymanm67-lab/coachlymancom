// CoachLyman Quick Send → Gmail Compose injector
(function () {
  const BASE = "https://www.coachlyman.com";
  const PICKER_PATH = "/admin/quick-send/picker";
  const BTN_CLASS = "cl-qs-btn";

  const ALLOWED_ORIGINS = ["https://www.coachlyman.com", "https://coachlyman.com"];
  let pickerWin = null;

  // Accept a video only from the picker window this script opened, on our own site.
  window.addEventListener("message", (e) => {
    if (!pickerWin || e.source !== pickerWin) return;
    if (!ALLOWED_ORIGINS.includes(e.origin)) return;
    if (!e.data || e.data.type !== "qs-pick") return;
    const url = safeUrl(e.data.url, true);
    if (!url) return;
    const composeBody = window.__cl_lastComposeBody;
    if (!composeBody) return;
    pickerWin = null;
    insertVideoBlock(composeBody, {
      url,
      title: typeof e.data.title === "string" ? e.data.title.slice(0, 200) : "",
      thumbnail: safeUrl(e.data.thumbnail, false),
    });
  });

  // Video links must be our own /v/ pages; thumbnails must be https images.
  function safeUrl(value, mustBeOurs) {
    if (typeof value !== "string") return null;
    try {
      const u = new URL(value);
      if (u.protocol !== "https:") return null;
      if (mustBeOurs && (!ALLOWED_ORIGINS.includes(u.origin) || !u.pathname.startsWith("/v/"))) return null;
      return u.href;
    } catch {
      return null;
    }
  }

  function openPicker(toEmail) {
    const url = BASE + PICKER_PATH + (toEmail ? `?to=${encodeURIComponent(toEmail)}` : "");
    pickerWin = window.open(url, "cl-qs-picker", "width=560,height=720");
  }

  function insertVideoBlock(bodyEl, data) {
    const link = document.createElement("a");
    link.href = data.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.style.cssText = "display:inline-block;text-decoration:none;color:#0a1628;";

    const wrap = document.createElement("div");
    wrap.contentEditable = "false";
    wrap.style.cssText = "max-width:480px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#fff;margin:8px 0;";

    if (data.thumbnail) {
      const img = document.createElement("img");
      img.src = data.thumbnail;
      img.alt = data.title || "Watch video";
      img.style.cssText = "display:block;width:100%;height:auto;";
      wrap.appendChild(img);
    }

    const meta = document.createElement("div");
    meta.style.cssText = "padding:12px 14px;background:linear-gradient(135deg,#0a1628,#122036);color:#f5f7fa;";
    meta.innerHTML = `
      <div style="font-size:11px;color:#f59e0b;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px;">▶ Watch a quick video</div>
      <div style="font-size:14px;font-weight:600;line-height:1.3;">${escapeHtml(data.title || "Quick video for you")}</div>
      <div style="font-size:11px;color:#8b9bb5;margin-top:6px;">${escapeHtml(data.url)}</div>
    `;
    wrap.appendChild(meta);
    link.appendChild(wrap);

    // Insert at cursor / end of compose body
    bodyEl.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount && bodyEl.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(link);
      range.collapse(false);
    } else {
      bodyEl.appendChild(link);
    }
    // Trigger Gmail input event so it saves draft
    bodyEl.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function injectIntoCompose(composeRoot) {
    if (composeRoot.querySelector(`.${BTN_CLASS}`)) return;
    // Gmail compose toolbar row that has Send button: aDh / btC. Send button is .T-I.J-J5-Ji.aoO
    const sendBtn = composeRoot.querySelector(".T-I.J-J5-Ji.aoO, [data-tooltip^='Send']");
    if (!sendBtn || !sendBtn.parentElement) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = BTN_CLASS;
    btn.textContent = "Insert Video";
    btn.title = "Insert a Quick Send video";
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      // Capture compose body for later insert
      const body = composeRoot.querySelector("[g_editable='true'], div[aria-label='Message Body'], div[role='textbox']");
      if (body) window.__cl_lastComposeBody = body;
      // Sniff "To" recipient(s)
      const toChip = composeRoot.querySelector("[email]");
      const toEmail = toChip ? toChip.getAttribute("email") : "";
      openPicker(toEmail || "");
    });
    sendBtn.parentElement.insertBefore(btn, sendBtn.nextSibling);
  }

  function scan() {
    document.querySelectorAll("[role='dialog'], .nH.Hd, .M9, .aoI").forEach(injectIntoCompose);
  }

  const obs = new MutationObserver(() => scan());
  obs.observe(document.body, { childList: true, subtree: true });
  scan();
})();
