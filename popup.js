const enabled = document.getElementById("enabled");
const dark = document.getElementById("dark");

// cargar config
chrome.storage.sync.get(
  { enabled: true, theme: "light" },
  (cfg) => {
    enabled.checked = cfg.enabled;
    dark.checked = cfg.theme === "dark";
  }
);

// guardar config
enabled.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabled.checked });
});

dark.addEventListener("change", () => {
  chrome.storage.sync.set({
    theme: dark.checked ? "dark" : "light"
  });
});
