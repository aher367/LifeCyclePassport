# 🌱 Green Cycle Passport - 家庭減碳履歷與鄰里循環平台

**Green Cycle Passport** 是一款基於 Next.js 16 (App Router) 與 Tailwind CSS 打造的高質感、響應式 Web 應用程式。專案旨在推動「永續消費與物資循環」，讓家庭物品擁有專屬的「數位產品護照 (DPP)」，並透過社區物資共享牆、聊聊信箱與 AI 診斷，延長物品壽命、量化減碳效益。

---

## 🗺️ 系統業務流程圖 (Flowchart)

以下為本平台的整體業務運行與資料流向圖：

```mermaid
graph TD
    %% 定義配色樣式
    classDef start fill:#EAF2EC,stroke:#3D694F,stroke-width:2px,color:#2C4D38;
    classDef process fill:#EDF5FC,stroke:#1A4F7A,stroke-width:2px,color:#1A4F7A;
    classDef decision fill:#FFF9E6,stroke:#805B00,stroke-width:2px,color:#805B00;
    classDef timeline fill:#FDF2F2,stroke:#9B1C1C,stroke-width:2px,color:#9B1C1C;

    subgraph DPP ["📓 數位產品護照 (DPP Lifecycle)"]
        A[建立新物品護照]:::start --> B[設定類別/製造碳足跡/預估壽命]:::process
        B --> C[(儲存至 LocalStorage)]:::process
        C --> D[計算生命週期健康度進度條]:::process
        D --> E[家庭減碳量儀表板呈現統計數據]:::process
    end

    subgraph AI ["🧠 AI 智慧診斷與修復 (AI Diagnosis & Repair)"]
        F[物品狀態標記為 小故障]:::start --> G[使用者輸入故障狀況描述]:::process
        G --> H{系統偵測 API 金鑰?}:::decision
        H -- 有金鑰 --> I[Gemini API 雲端生成診斷結果]:::process
        H -- 無金鑰 --> J[本地關鍵字引擎分析匹配]:::process
        I --> K[生成針對性建議與預估延長壽命減碳量]:::process
        J --> K
        K --> L[對接無地區限制專業 YouTube 維修影片]:::process
        L --> M[點選 執行修復]:::process
        M --> N[狀態改回良好/寫入時間軸事件/累計減碳效益]:::timeline
    end

    subgraph Share ["🤝 社區共享與聊聊對話 (Community Sharing & Chat)"]
        O[鄰居發布尋借/贈送貼文]:::start --> P[AI 自動媒合比對資產庫閒置物品]:::process
        P --> Q{符合大類且滿足物品關鍵字?}:::decision
        Q -- 是 --> R[貼文顯示閃爍綠色 AI 契合出借推薦]:::process
        Q -- 否 --> S[顯示一般貼文]:::process
        R --> T[點選 私訊聯絡]:::process
        S --> T
        T --> U[動態註冊夥伴資料 & 開啟空白對話框]:::process
        U --> V[使用者輸入訊息並發送]:::process
        V --> W[賦予對話 time & 數值 timestamp]:::process
        W --> X[對話清單依最後訊息 timestamp 降序置頂排序]:::process
        X --> Y[1.5 秒觸起模擬鄰居智慧回覆]:::process
    end
```

---

## 🌟 核心特色功能

### 📓 1. 數位產品護照 (Digital Product Passport)
- **資產數位化**：為每件家用電器、家具、3C 產品建立履歷，追蹤購買日期、AI 預期壽命與製造碳足跡。
- **碳排放儀表板**：直觀展示管理物品件數、平均壽命、累計減碳量 (kg CO₂) 與循環行動次數。
- **健康度進度條**：依據使用年限動態計算生命週期進度，警示老化物品。

### 🧠 2. 雙模 AI 智慧維修診斷
- **線上 Gemini 診斷**：對接 Gemini API，依據故障描述即時生成量身的修復建議與減碳回報。
- **離線關鍵字規則引擎**：若無 API 金鑰，系統內建強大的關鍵字解析器。輸入「螢幕、電池、氣炸不熱、單車鏈條異音、沙發皮裂」等關鍵字，會自動匹配並給出極為精準、寫實的排查技巧，避免答非所問。
- **維修影片與地圖**：提供無地區限制的 100% 播放 YouTube 維修影片（如 Dyson 清潔、單車上油等）並串接鄰近維修點。

### 🤝 3. 鄰里共享循環牆 (Community Sharing Wall)
- **三種貼文類型**：支援「🔧 尋借物資」、「🎁 贈送物資」與新設的「🏷️ 二手買賣」功能。
- **AI 自動媒合提示**：系統會自動比對鄰居發布的尋借貼文與您資產庫中的閒置物品。若有匹配，會在貼文卡片上顯示閃爍的綠色「AI 契合推薦」提示。
- **多維度排序**：支援「依距離遠近（從小到大）」以及「依發布時間（最新在最前，使用精確時間戳比對）」進行即時排序與類別篩選。

### 💬 4. 即時聊聊信箱 (Inbox & Chat)
- **動態私訊發起**：在共享牆上點擊任何鄰居（包含預設清單外的鄰居）的「私訊聯絡」，系統會立刻在側欄動態新增該聯居頭像，並直接跳轉展開**空白對話框**，把發言權留給使用者。
- **最近聊天室置頂**：基於 `timestamp` 排序演算法，不論是傳送訊息還是接收模擬回覆，該對話視窗都會**即時置頂於清單最上方**。

### 🔔 5. 通知中心 (Notification Center)
- **多功能跳轉**：點選通知中心的私訊會直接進入該對話框；點選契合提醒則跳轉至共享牆。
- **流暢滾動與邊框發光**：點擊通知後，頁面會自動流暢滾動 (Smooth Scroll) 將目標卡片置中，並**加上綠色光圈邊框 (`ring-4`) 進行 3 秒鐘的閃爍提示**，指引極為明確。

---

## 🔍 程式碼導讀：應該看哪裡？

如果您想向他人展示本專案的**功能設計與邏輯實力**，推薦導讀以下檔案：

### 1. 🧠 本地 AI 診斷規則引擎 — [`src/lib/diagnoseHelper.ts`](file:///c:/Users/small/Downloads/LifeCycle%20Passport/src/lib/diagnoseHelper.ts)
- **看點**：這裡實作了精緻的中文語意關鍵字解析。它能判斷使用者的輸入（如「充電」、「除塵」、「開裂」、「變速」等），並根據家電、3C、家具、交通工具四個大類給予完全貼切、合理的步驟式維修指導，是展示本地模擬邏輯的代表作品。

### 2. 💬 聊聊排序與動態 jump 邏輯 — [`src/app/chat/page.tsx`](file:///c:/Users/small/Downloads/LifeCycle%20Passport/src/app/chat/page.tsx)
- **看點**：
  - 觀察 `useEffect` 中動態感應 URL 參數的 Observer 寫法。
  - 觀察 `activePartners` 的 `sort` 演算法，它結合了空白對話優先權與毫秒級時間戳排序（第 162-182 行），能展現您處理複雜 UI 資料狀態的技巧。

### 3. 🤝 社區匹配與精確時間排序 — [`src/app/sharing/page.tsx`](file:///c:/Users/small/Downloads/LifeCycle%20Passport/src/app/sharing/page.tsx)
- **看點**：
  - `getMatchingItemsText` 函數中，如何動態拿使用者資產庫的狀態去匹配社區尋借的語意關鍵字。
  - 貼文篩選器 `filteredPosts` 如何整合類別、搜尋、AI 契合，並使用時間戳比對進行降序排序（第 277-289 行）。
  - URL 清除與自動滾動至指定貼文、發光閃爍的 DOM 操作邏輯。

### 4. 🗄️ 資料結構與預載資料設定 — [`src/lib/storageHelper.ts`](file:///c:/Users/small/Downloads/LifeCycle%20Passport/src/lib/storageHelper.ts)
- **看點**：定義了整個家庭數位產品護照的 TypeScript Interfaces（`ItemPassport`, `TimelineEvent` 等），並在 `loadMockData` 中配置了高度邏輯自洽、無破損圖片、且帶有正確時間序列的 preloaded 資料。

---

## 🛠️ 開發與安裝步驟

### 1. 複製專案與安裝套件
```bash
npm install
```

### 2. 本地開發執行
```bash
npm run dev
```
打開瀏覽器至 [http://localhost:3000](http://localhost:3000)。
> 提示：進入網頁後，請先在導覽列點選「資料重置」，再點選「載入展示資料」，即可生成最完整的測試展示履歷。

### 3. 生產環境編譯測試
```bash
npm run build
```
