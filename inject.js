// 在 Threads 頁面裡攔截資料請求，把含有 video_versions（完整影片＋聲音）的回應轉給 content.js
(function () {
  const send = t => { if (t && t.includes("video_versions")) window.postMessage({ __tdl: 1, t }, "*"); };
  const of = window.fetch;
  window.fetch = async function (...a) {
    const r = await of.apply(this, a);
    try { r.clone().text().then(send).catch(() => {}); } catch (e) {}
    return r;
  };
  const oo = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (...a) {
    this.addEventListener("load", () => {
      try { if (!this.responseType || this.responseType === "text") send(this.responseText); } catch (e) {}
    });
    return oo.apply(this, a);
  };
})();
