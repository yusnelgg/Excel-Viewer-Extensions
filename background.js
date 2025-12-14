chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  // abrir viewer
  if (msg.type === "OPEN_VIEWER") {
    const viewerUrl = chrome.runtime.getURL(
      `viewer.html?file=${encodeURIComponent(msg.url)}`
    );
    chrome.tabs.create({ url: viewerUrl });
  }

  // cargar excel
  if (msg.type === "FETCH_EXCEL") {
    fetch(msg.url)
      .then(r => r.arrayBuffer())
      .then(buf => {
        sendResponse({
          buffer: Array.from(new Uint8Array(buf))
        });
      })
      .catch(err => {
        sendResponse({ error: err.message });
      });

    return true; // 🔑 OBLIGATORIO
  }
});
