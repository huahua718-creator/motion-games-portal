# AERO SOL 3D｜晴空跨屏體感飛行系統 v1.0

整合於單一網頁的 3D 跨屏體感飛行互動系統，支援大螢幕 3D 渲染（Three.js）與手機控制器（QR Code 配對）。

## 功能特色

- **雙屏即時配對與三通道同步**：
  - **PeerJS（WebRTC P2P）**：免申請金鑰，部署上線後手機掃描 QR Code 即可直接跨裝置低延遲雙向同步（包含觸覺震動回傳）。
  - **Firebase Firestore（選用擴充）**：已保留 `MANUAL_FIREBASE_CONFIG` 設定區塊，未來申請 Firebase 後填入即可啟用雲端同步。
  - **BroadcastChannel**：同瀏覽器雙分頁零延遲離線模擬。
- **三種即時切換操作模式**：
  - **模式 A（動作感測器）**：陀螺儀傾斜控制、一鍵置中校正、門檻式甩動（`> 15 m/s²`）觸發渦輪翻滾、下半部盲按發射區。
  - **模式 B（MediaPipe 相機手勢）**：本地端手部 21 節點骨架辨識（`320×240`、鏡像反轉），張掌飛行、握拳連射、雙指捏合加速。
  - **模式 C（虛擬觸控與鍵盤測試）**：手機虛擬飛行搖桿，以及大螢幕單機測試面板（支援 `WASD`/方向鍵 + `Space` + `Shift`）。

## 未來啟用 Firebase 同步方式

1. 至 [Firebase Console](https://console.firebase.google.com/) 建立專案並新增 Web App。
2. 啟用 **Authentication → Sign-in method → Anonymous（匿名登入）**。
3. 啟用 **Cloud Firestore** 資料庫。
4. 開啟 `index.html`，找到 `MANUAL_FIREBASE_CONFIG`，貼上您的 `apiKey`、`authDomain`、`projectId`、`storageBucket`、`messagingSenderId`、`appId` 並推送更新即可自動啟用。
