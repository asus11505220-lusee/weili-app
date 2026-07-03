# Changelog

本專案的重大版本紀錄。

## [1.1.0] - 2026-07-03

### 里程碑
- **RevenueCat 金流串接完成並通過真實刷卡與退款測試**：「尊榮專業版」訂閱與「大樂透」解鎖功能皆已驗證可正常購買與退款，為正式營利版本。
- 新增 `ProContext`（[src/context/ProContext.tsx](src/context/ProContext.tsx)）統一管理 Pro 狀態，初始化 RevenueCat SDK、監聽訂閱狀態變化、提供購買與復原購買（Restore Purchases）能力。
- 新增付費引導頁 [src/app/paywall.tsx](src/app/paywall.tsx)，整合方案特權說明、購買按鈕與復原購買流程。
- 「大樂透」求籤與「回測分析中心」（[src/app/(tabs)/backtest.tsx](src/app/(tabs)/backtest.tsx)）改為 Pro 限定功能，未解鎖使用者導向 Paywall；Pro 使用者可無限次求籤且不顯示廣告。
- 免責聲明與商店說明對齊：回測分析頁明確標示「本功能提供之回測數據及生肖分析僅供參考，不保證中獎率」。
- 新增購買流程埋點：`view_sponsor_page`、`click_purchase_button`、`purchase_success`，並同步 `is_pro_sponsor` 使用者屬性至 Firebase Analytics（[src/lib/analytics.ts](src/lib/analytics.ts)）。
- API 服務改接正式 Cloud Run 網域（[src/services/apiService.ts](src/services/apiService.ts)），移除本機開發用網址。
- 版號更新至 `1.1.0`（[app.json](app.json)）。

### 已知事項
- 本版本僅上架 Android；`ProContext.tsx` 中的 iOS RevenueCat API Key 尚為預留值，待規劃 iOS 版本時補上。

## [1.0.0] - 初始上架版本
- 完成生肖核心求籤功能與廣告基礎設定（AdMob 橫幅與獎勵廣告）。
- 新增大樂透彩券、回測分析頁面與求籤等待提示。
