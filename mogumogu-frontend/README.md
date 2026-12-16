# MoguMogu Pick — Frontend

團體餐廳管理與隨機抽選系統，提供餐廳清單管理、隨機抽選、餐廳地圖及群組管理等功能，讓朋友、同事或家人共同決定每天要吃什麼。

![Vue](https://img.shields.io/badge/Vue-3.5.42-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8.2.2-646CFF?logo=vite)
![PrimeVue](https://img.shields.io/badge/PrimeVue-4.5.5-10B981)
![Version](https://img.shields.io/badge/Version-v1.0.1-blue)

## 頁面與功能

| 頁面       | 路由                         | 功能說明                       |
| ---------- | ---------------------------- | ------------------------------ |
| 會員登入   | `/login`                     | 會員登入與身分驗證             |
| 會員註冊   | `/register`                  | 建立會員帳號                   |
| 餐廳清單   | `/restaurant-list`           | 餐廳搜尋、篩選、新增及分類管理 |
| 餐廳詳細   | `/restaurants/:restaurantId` | 查看及編輯餐廳資料與餐點       |
| 餐廳抽選   | `/restaurant-random`         | 隨機抽選、分類抽選及重置抽籤池 |
| 餐廳地圖   | `/map`                       | 附近餐廳搜尋                   |
| 選擇歷史   | `/restaurant-selection`      | 查看及管理餐廳選擇紀錄         |
| 群組管理   | `/group`                     | 群組資料、成員及權限管理       |
| 未加入群組 | `/no-group`                  | 尚未加入群組的會員建立群組     |

## 開發技術與套件

| 類型         | 技術與套件                     |
| ------------ | ------------------------------ |
| 開發語言     | TypeScript 6.0                 |
| 前端框架     | Vue 3                          |
| 頁面路由     | Vue Router                     |
| 狀態管理     | Pinia                          |
| UI 元件      | PrimeVue、DaisyUI              |
| 樣式框架     | Tailwind CSS、PrimeFlex        |
| HTTP 請求    | Axios                          |
| 地圖套件     | Leaflet、Leaflet Extra Markers |
| 地理資料     | TopoJSON Client                |
| 日期處理     | Day.js                         |
| 圖示套件     | Lucide、Iconify、PrimeIcons    |
| 程式碼檢查   | ESLint、Oxlint                 |
| 程式碼格式化 | Prettier                       |
| 專案建置     | Vite                           |

## 系統設計

- RESTful API 串接
- JWT 身分驗證
- 路由守衛與登入狀態管理
- 群組加入狀態驗證
- 路由元件延遲載入
- 共用 UI 元件
- 全域錯誤處理
- 後端服務健康檢查

## 專案啟動

環境需求：

- Node.js 22.18.0 以上的 22.x 版本，或 24.12.0 以上版本
- npm

安裝套件：

`npm install`

啟動開發環境：

`npm run dev`

建置專案：

`npm run build`

預覽建置結果：

`npm run preview`

## API 文件

- API Version：v1.0.1
- Swagger UI：https://mogumogu-pick.onrender.com/swagger-ui/index.html#/

詳細請求參數、回傳格式及 API 測試請參考 Swagger UI。
