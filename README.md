# Threads 影片下載（Chrome 擴充功能）

在 Threads 每篇有影片的貼文下方，「讚／回覆／轉發／分享／儲存」那一排後面多一個 **「下載」** 按鈕，按一下就把影片存到電腦。

![下載按鈕位置](docs/screenshot.png)

- 下載的是**完整影片（畫面＋聲音）**，不是只有聲音或只有畫面
- 直接在你平常用的 Chrome 裡執行，不需要另外登入、不需要貼網址
- 不收集任何資料、不連到 Threads 以外的伺服器

---

## 安裝（約 1 分鐘）

這個擴充功能沒有上架 Chrome 線上應用程式商店，需要用「開發人員模式」手動載入：

1. 按本頁右上方綠色的 **Code** → **Download ZIP**，下載後解壓縮到一個固定的資料夾（之後不要刪掉或移動）
2. Chrome 網址列輸入 `chrome://extensions` 後按 Enter
3. 打開右上角的 **開發人員模式**
4. 按左上角 **載入未封裝項目**，選剛才解壓縮的資料夾（裡面要看得到 `manifest.json`）
5. 擴充功能清單出現「Threads 影片下載」就完成了

> Edge 也可以用：網址列輸入 `edge://extensions`，步驟相同。

## 使用方式

1. 打開 [threads.com](https://www.threads.com)，已開啟的分頁請先按 **F5** 重新整理
2. 有影片的貼文，在「儲存」右邊會出現 **⬇ 下載**
3. 按下去，按鈕會顯示「下載中…」→「已下載 ✔」
4. 影片會存在 Chrome 預設下載資料夾裡的 **`Threads影片`** 資料夾，檔名是貼文代碼（例如 `DgRKAUvCUDW.mp4`）

## 常見問題

**看不到「下載」按鈕？**
- 確認擴充功能有啟用，並把 Threads 分頁按 F5 重新整理
- 只有含影片的貼文才會出現按鈕

**按了顯示「找不到影片，請點進貼文再按」？**
點進那篇貼文的單獨頁面後再按一次。

**突然整個不能用了？**
Threads 改版時可能會失效，請到 [Issues](../../issues) 回報，附上貼文網址和畫面截圖。

**更新到新版？**
重新下載 ZIP 覆蓋原本的資料夾，再到 `chrome://extensions` 按擴充功能上的 🔄 重新載入。

## 運作原理（給想研究的人）

| 檔案 | 用途 |
|---|---|
| `manifest.json` | 擴充功能設定（Manifest V3） |
| `inject.js` | 在 Threads 頁面中讀取載入的貼文資料，找出每篇貼文的完整影片網址 |
| `content.js` | 在按鈕列加上「下載」，並對應到正確的貼文和影片 |
| `background.js` | 用 Chrome 內建的下載功能存檔 |

Threads 網頁播放時會把畫面和聲音拆成兩個檔分開串流，所以直接抓播放中的檔案常常只有聲音。這個工具改用貼文資料裡的 `video_versions`，拿到畫面和聲音合在一起的完整 mp4。

## 注意事項

- 本工具為個人開發的非官方工具，**與 Meta、Threads 沒有任何關係**
- 請只下載你有權保存的影片（例如自己的作品，或已取得作者同意的內容），並尊重原作者的著作權
- 使用本工具須自行遵守 Threads 的使用條款，作者不負任何責任

## 授權

[MIT License](LICENSE) © 2026 karasRyan

---

### English

A Chrome extension that adds a **Download** button next to the Like / Reply / Repost / Share / Save row on Threads posts that contain video. It saves the full MP4 (video + audio) to a `Threads影片` folder in your Downloads.
Install: download ZIP → `chrome://extensions` → enable Developer mode → Load unpacked → select the folder.
Unofficial, not affiliated with Meta. Only download content you have the right to save. MIT licensed.
