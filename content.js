// Threads 影片下載 v7：每篇有影片的貼文，在 讚/回覆/轉發/分享/儲存 那排後面加「下載」
(function () {
  // ── 收集頁面資料（一開始的 script ＋ 之後滑動載入的資料，由 inject.js 轉來）──
  const captured = [];
  window.addEventListener("message", e => {
    if (e.source === window && e.data && e.data.__tdl) {
      captured.push(e.data.t);
      if (captured.length > 80) captured.shift();
    }
  });
  const sources = () => [Array.from(document.querySelectorAll("script")).map(s => s.textContent).join("\n"), ...captured];

  function firstUrl(block) {
    const u = block.match(/"url"\s*:\s*"([^"]+)"/);
    if (!u) return null;
    try { return JSON.parse('"' + u[1] + '"'); } catch (e) { return u[1].replace(/\\\//g, "/"); }
  }

  // 貼文代碼 → 完整影片（含聲音）網址：取離 "code":"XXX" 最近的 video_versions
  function urlForCode(code) {
    let best = null, bestDist = Infinity;
    const key = '"code":"' + code + '"';
    for (const text of sources()) {
      const idx = [];
      let i = -1;
      while ((i = text.indexOf(key, i + 1)) !== -1) idx.push(i);
      if (!idx.length) continue;
      const re = /"video_versions"\s*:\s*\[(.*?)\]/gs;
      let m;
      while ((m = re.exec(text))) {
        const url = firstUrl(m[1]);
        if (!url) continue;
        for (const c of idx) {
          const d = Math.abs(m.index - c);
          if (d < bestDist) { bestDist = d; best = url; }
        }
      }
    }
    return best;
  }

  // ── 畫面判斷 ──
  const LIKE_RE = /^(讚|收回讚|Like|Unlike)$/;
  const isLike = s => {
    const t = s.querySelector(":scope > title");
    const l = (t && t.textContent) || s.getAttribute("aria-label") || "";
    return LIKE_RE.test(l.trim());
  };
  const likeCount = el => Array.from(el.querySelectorAll("svg")).filter(isLike).length;
  const codeOf = a => { const m = (a.getAttribute("href") || "").match(/\/post\/([\w-]+)/); return m && m[1]; };

  function rowOf(likeSvg) {
    const btn = likeSvg.closest('[role="button"]') || likeSvg.parentElement;
    let row = btn.parentElement;
    for (let j = 0; j < 4 && row && row.children.length < 4; j++) row = row.parentElement;
    return row;
  }

  // 這一排所屬貼文的範圍（只含這一篇）
  function postBox(row) {
    let n = row, last = row;
    for (let i = 0; i < 25 && n; i++, n = n.parentElement) {
      if (likeCount(n) > 1) break;
      last = n;
    }
    return last;
  }

  function videosFor(row) {
    const box = postBox(row);
    let vids = Array.from(box.querySelectorAll("video"));
    if (vids.length) return vids;
    // 全螢幕檢視：影片在按鈕列正上方
    const dlg = row.closest('[role="dialog"]');
    if (dlg) {
      const rr = row.getBoundingClientRect();
      vids = Array.from(dlg.querySelectorAll("video")).filter(v => {
        const vr = v.getBoundingClientRect();
        return vr.width > 0 && rr.left < vr.right && rr.right > vr.left;
      });
    }
    return vids;
  }

  function postCode(row) {
    const box = postBox(row);
    for (const a of box.querySelectorAll('a[href*="/post/"]')) { const c = codeOf(a); if (c) return c; }
    // 貼文標頭連結在這排上方：找最接近的那一個
    const top = row.getBoundingClientRect().top;
    const scope = row.closest('[role="dialog"]') || document;
    let best = null, bestTop = -Infinity;
    for (const a of scope.querySelectorAll('a[href*="/post/"]')) {
      const t = a.getBoundingClientRect().top;
      if (t <= top && t > bestTop && codeOf(a)) { bestTop = t; best = codeOf(a); }
    }
    if (best) return best;
    const m = location.pathname.match(/\/post\/([\w-]+)/);
    return m ? m[1] : null;
  }

  // 畫面上看得最清楚、正在播的那支
  function bestVideo(list) {
    let best = null, score = -1;
    for (const v of list) {
      const r = v.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      let s = w * h;
      if (s > 0 && !v.paused) s *= 2;
      if (s > score) { score = s; best = v; }
    }
    return best;
  }

  function resolve(row) {
    const code = postCode(row);
    let url = code && urlForCode(code);
    if (!url) {
      const v = bestVideo(videosFor(row));
      const src = v && (v.currentSrc || v.src || "");
      if (src.startsWith("http")) url = src.replace(/[&?](bytestart|byteend)=\d+/g, "");
    }
    return { url, code: code || "threads_" + Date.now() };
  }

  // ── 按鈕 ──
  const ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/></svg>';

  function addToRow(row) {
    if (!row || row.querySelector(".tdl-btn")) return;
    if (!videosFor(row).length) return;           // 沒影片的貼文不加
    const b = document.createElement("div");
    b.className = "tdl-btn";
    b.setAttribute("role", "button");
    b.innerHTML = ICON + '<span class="tdl-label">下載</span>';
    Object.assign(b.style, {
      display: "inline-flex", alignItems: "center", gap: "4px", padding: "6px 10px",
      borderRadius: "18px", cursor: "pointer", fontSize: "13px", color: "inherit", userSelect: "none"
    });
    b.onmouseenter = () => (b.style.background = "rgba(128,128,128,.15)");
    b.onmouseleave = () => (b.style.background = "transparent");
    const stop = e => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
    ["pointerdown", "mousedown", "pointerup", "mouseup", "touchstart"].forEach(t => b.addEventListener(t, stop, true));
    b.addEventListener("click", e => {
      stop(e);
      const label = b.querySelector(".tdl-label");
      const { url, code } = resolve(row);
      if (!url) { label.textContent = "找不到影片，請點進貼文再按"; return; }
      label.textContent = "下載中…";
      chrome.runtime.sendMessage({ type: "dl", url, name: code + ".mp4" }, r => {
        label.textContent = r && r.ok ? "已下載 ✔" : "失敗 ✘ " + ((r && r.err) || "");
        setTimeout(() => (label.textContent = "下載"), 3000);
      });
    }, true);
    row.appendChild(b);
  }

  function scan() {
    document.querySelectorAll("svg").forEach(s => { if (isLike(s)) addToRow(rowOf(s)); });
  }

  let t = null;
  scan();
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 300); })
    .observe(document.body, { childList: true, subtree: true });
})();
