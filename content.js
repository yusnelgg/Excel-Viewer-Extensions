let enabled = true;

// cargar config al iniciar
chrome.storage.sync.get({ enabled: true }, (cfg) => {
  enabled = cfg.enabled;
});

// escuchar cambios en tiempo real
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    enabled = changes.enabled.newValue;
  }
});

document.addEventListener("click", (e) => {
  if (!enabled) return;

  const link = e.target.closest("a");
  if (!link) return;

  const href = link.href;
  if (!href) return;

  if (href.endsWith(".xlsx") || href.endsWith(".xls")) {
    e.preventDefault();
    e.stopPropagation();

    chrome.runtime.sendMessage({
      type: "OPEN_VIEWER",
      url: href
    });
  }
});
