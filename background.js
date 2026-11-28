chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type !== "dl") return;
  chrome.downloads.download({
    url: msg.url,
    filename: "Threads影片/" + msg.name,
    conflictAction: "uniquify"
  }, id => reply({ ok: !!id, err: chrome.runtime.lastError && chrome.runtime.lastError.message }));
  return true;
});
