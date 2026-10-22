# Achycat / Security Lab

繁體中文個人資安網站，採用獨立 HTML 分頁，共用本機 CSS 與 JavaScript。無需建置、第三方套件、外部字體或後端。

## 開啟方式

以瀏覽器開啟 `index.html`，點擊導覽即可切換頁面。所有站內路徑皆使用相對網址，也能在靜態網站子目錄中瀏覽。發布或搬移時，請一併保留所有 HTML、`styles.css`、`script.js` 與 `logo.svg`。

所有頁面左上角使用 Achycat 名稱與瞄準鏡造型的向量 Logo，並以同一個 `logo.svg` 作為網站圖示。Logo 可直接編輯 SVG，共用字體與小字樣式位於 `styles.css`。

## 頁面

| 檔案 | 內容 |
| --- | --- |
| `index.html` | 首頁、專長與各頁入口 |
| `about.html` | 自我介紹與經驗亮點 |
| `projects.html` | 自製靶機、原始碼與下載欄位 |
| `writing.html` | iThome 個人檔案、鐵人賽文章入口與研究筆記 |
| `activities.html` | 活動名稱、日期、角色、心得與照片預留 |
| `certifications.html` | CPTS 準備狀態、未來證照與心得欄位 |
| `contact.html` | GitHub、Email、iThome 與 LinkedIn 預留 |

## 已設定連結

- GitHub：https://github.com/achycat
- iThome / IT 鐵人賽個人檔案：https://ithelp.ithome.com.tw/users/20114733
- Email：achycat1651@gmail.com（使用 `mailto:` 開啟預設郵件程式）

外部網站使用另開分頁並設定 `rel="noopener noreferrer"`；頁面載入本身不會自動向這些網站發送請求。iThome 目前僅加入使用者提供的個人檔案網址，未匯入外部文章。

## 更新內容

在各 HTML 搜尋「編輯區」可找到待補位置；配色位於 `styles.css` 開頭的 `:root`。

- 靶機：補上難度、部署方式、設計筆記、原始碼與下載網址。
- 文章：補上鐵人賽原文及新文章的標題、摘要與連結。
- 活動：補上名稱、日期、參與角色、心得與照片。
- 證照：CPTS 目前標示「準備中」。取得後再補上取得日期與驗證網址。
- LinkedIn：確認個人網址後再啟用連結；GitHub、iThome 與 Email 已設定。

未提供連結的項目使用不可點擊的文字佔位，避免空白連結。資料確認後，再將對應 `span` 改為 `a`、設定實際 `href` 並移除 `aria-disabled`；Email 使用 `mailto:`。

各頁的導覽與頁尾是靜態 HTML，修改共用聯絡資訊或新增分頁時需同步更新所有頁面。每頁具有獨立標題、描述與 `aria-current="page"`；不依賴 JavaScript 路由，可直接開啟、重新整理、使用上一頁或下一頁。

圖示與拓樸圖以內嵌 SVG 及 CSS 製作，屬於概念示意，不是靶機的實際架構或即時系統資訊。頁面具備手機導覽、鍵盤焦點樣式與減少動態效果支援；手機選單支援 Escape 關閉，停用 JavaScript 時仍可閱讀與導覽。

## GitHub Pages 部署

目標儲存庫：`achycat/achycat.github.io`。預計網站網址：`https://achycat.github.io/`。

1. 在 GitHub 建立公開儲存庫 `achycat.github.io`，預設分支使用 `main`。
2. 將七個 HTML、`styles.css`、`script.js`、`logo.svg`、`.nojekyll` 與本說明上傳至儲存庫根目錄。
3. 進入 **Settings → Pages**，選擇 **Deploy from a branch**，來源設為 **main / (root)** 並儲存。
4. 等待 GitHub Pages 部署成功，再確認首頁、各分頁及共用資源正常。

`.nojekyll` 讓 GitHub Pages 直接提供既有靜態檔案，不套用 Jekyll 主題。網站後續更新可直接提交至 `main`，由 Pages 自動重新部署。

部署壓縮檔僅供傳遞，請勿將 ZIP 本身作為網站首頁上傳；應上傳解壓後的各個檔案。網站不提供線上靶機服務。

## 無障礙與動態效果

- 一般文字以至少 4.5:1 為對比目標；主要文字、輔助文字及強調色使用不透明色票，標頭使用實心背景。
- 互動元件使用清楚的 3px 焦點外框，並支援高對比模式。主要導覽按鈕與連結至少 44px 高。
- 每頁的「跳至主要內容」連結會將焦點移至主內容；連結保持原生 Tab / Shift+Tab 順序，沒有正值 tabindex。
- 手機導覽使用原生按鈕，可由 Enter / Space 展開或收合；Escape 收合並返回按鈕，焦點離開標頭時自動收合。縮放跨越版面斷點時，焦點不會留在隱藏元件。
- 導覽僅在 JavaScript 成功初始化後收合；JavaScript 未載入或停用時，連結仍可瀏覽。
- 移除淡入位移與平滑捲動，內容不會因動畫設定而隱藏。尊重 prefers-reduced-motion，停用轉場與動畫；沒有自動輪播、閃爍或大範圍移動效果。

程式與色票檢查不等同完整 WCAG 2.2 AA 認證；仍應以實際瀏覽器、鍵盤與輔助科技進行人工驗證。

執行 `node --test accessibility.test.cjs` 可驗證色票對比（含保守的疊色範圍）、選單焦點與斷點行為、跳至內容及減少動效設定。測試使用 DOM 狀態模擬，不取代真實瀏覽器或螢幕閱讀器測試。
