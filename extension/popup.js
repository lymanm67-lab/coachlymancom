const BASE = "https://www.coachlyman.com";

const open = (path) => {
  chrome.tabs.create({ url: BASE + path });
  window.close();
};

document.getElementById("open-prompter").addEventListener("click", () => open("/teleprompter"));
document.getElementById("open-remote").addEventListener("click", () => open("/teleprompter/remote"));
document.getElementById("open-erp").addEventListener("click", () => open("/admin/erp"));
