# MoguMogu Pick — Backend

團體餐廳管理與隨機抽選系統，讓朋友、同事或家人共同管理餐廳清單，解決每天「要吃什麼？」的問題，並透過 REST API 提供前端整合使用。

![Java](https://img.shields.io/badge/Java-25-ED8B00?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.3-6DB33F?logo=springboot)
![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql)
![JWT](https://img.shields.io/badge/Auth-JWT-000000)
![API](https://img.shields.io/badge/API-v1.0.1-blue)

## 專案功能

| 功能     | 說明                             |
| -------- | -------------------------------- |
| 會員管理 | 會員註冊、登入與 JWT 身分驗證    |
| 群組管理 | 群組建立、成員管理與權限移轉     |
| 餐廳管理 | 餐廳新增、修改、刪除、搜尋與篩選 |
| 分類管理 | 自訂餐廳分類與排序               |
| 餐點管理 | 餐點名稱、價格與排序管理         |
| 餐廳抽選 | 隨機抽選、分類抽選與抽籤池重置   |
| 選擇歷史 | 餐廳選擇紀錄管理                 |
| 餐廳地圖 | 附近餐廳搜尋與台灣縣市餐廳查詢   |

## 開發技術與套件

| 類型       | 技術與套件                                   |
| ---------- | -------------------------------------------- |
| 開發語言   | Java 25                                      |
| 後端框架   | Spring Boot 4.1.3、Spring MVC                |
| 身分驗證   | Spring Security、OAuth2 Resource Server、JWT |
| 資料存取   | Spring Data JPA                              |
| 資料庫     | MySQL、H2                                    |
| 資料庫遷移 | Flyway                                       |
| 資料驗證   | Bean Validation                              |
| HTTP 請求  | Spring RestClient                            |
| API 文件   | Springdoc OpenAPI、Swagger UI                |
| Excel 處理 | Apache POI                                   |
| 系統監控   | Spring Boot Actuator                         |
| 開發輔助   | Lombok、Spring Boot DevTools                 |
| 測試       | Spring Boot Test                             |
| 專案建置   | Maven                                        |

## 系統設計

- RESTful API
- JWT 身分驗證
- 角色與權限管理
- 群組資料管理
- DTO 請求與回應分離
- 分頁、排序與篩選
- 資料欄位驗證

## 使用者角色

| 角色         | 說明       |
| ------------ | ---------- |
| SYSTEM_ADMIN | 系統管理員 |
| GROUP_ADMIN  | 群組管理員 |
| USER         | 一般使用者 |

## API 一覽

### 會員驗證（Auth）

| Method | Endpoint         | 說明     |
| ------ | ---------------- | -------- |
| POST   | `/auth/register` | 會員註冊 |
| POST   | `/auth/login`    | 會員登入 |

### 會員管理（User）

| Method | Endpoint    | 說明                 |
| ------ | ----------- | -------------------- |
| GET    | `/users/me` | 取得目前登入會員資料 |

### 群組管理（Groups）

| Method | Endpoint                                                     | 說明         |
| ------ | ------------------------------------------------------------ | ------------ |
| GET    | `/groups`                                                    | 取得所有群組 |
| POST   | `/groups`                                                    | 新增群組     |
| POST   | `/groups/me`                                                 | 自行建立群組 |
| GET    | `/groups/{groupId}`                                          | 取得指定群組 |
| PATCH  | `/groups/{groupId}`                                          | 修改群組     |
| GET    | `/groups/{groupId}/members`                                  | 取得群組成員 |
| POST   | `/groups/{groupId}/members`                                  | 新增群組成員 |
| POST   | `/groups/leave/{userId}`                                     | 退出群組     |
| POST   | `/groups/{groupAdminUserId}/transfer-admin/{transferUserId}` | 移轉管理權   |

### 餐廳管理（Restaurants）

| Method | Endpoint                  | 說明             |
| ------ | ------------------------- | ---------------- |
| GET    | `/restaurants`            | 取得所有餐廳     |
| POST   | `/restaurants`            | 新增餐廳         |
| GET    | `/restaurants/{id}`       | 取得指定餐廳     |
| PATCH  | `/restaurants/{id}`       | 修改餐廳         |
| DELETE | `/restaurants/{id}`       | 刪除餐廳         |
| GET    | `/restaurants/group/{id}` | 取得群組餐廳清單 |

### 餐廳分類（Restaurant Categories）

| Method | Endpoint                                 | 說明         |
| ------ | ---------------------------------------- | ------------ |
| GET    | `/restaurant-categories`                 | 取得所有分類 |
| GET    | `/restaurant-categories/group/{groupId}` | 取得群組分類 |
| POST   | `/restaurant-categories/group`           | 新增分類     |
| PATCH  | `/restaurant-categories/{id}`            | 修改分類     |
| DELETE | `/restaurant-categories/{id}`            | 刪除分類     |

### 餐點管理（Dishes）

| Method | Endpoint                            | 說明             |
| ------ | ----------------------------------- | ---------------- |
| GET    | `/dishes/restaurant/{restaurantId}` | 取得餐廳餐點清單 |
| POST   | `/dishes`                           | 新增餐點         |
| PATCH  | `/dishes/{id}`                      | 修改餐點         |
| DELETE | `/dishes/{id}`                      | 刪除餐點         |

### 餐廳抽選（Restaurant Random）

| Method | Endpoint                          | 說明         |
| ------ | --------------------------------- | ------------ |
| POST   | `/restaurants-random`             | 隨機抽選餐廳 |
| POST   | `/restaurants-random/choose/{id}` | 確認選擇餐廳 |
| POST   | `/restaurants-random/clear`       | 重置抽籤池   |

### 選擇歷史（Restaurant Selections）

| Method | Endpoint                                 | 說明             |
| ------ | ---------------------------------------- | ---------------- |
| GET    | `/restaurant-selections/group/{groupId}` | 取得群組選擇歷史 |
| POST   | `/restaurant-selections/group`           | 新增選擇紀錄     |
| DELETE | `/restaurant-selections/{id}`            | 刪除選擇紀錄     |

### 餐廳地圖（Restaurant Map）

| Method | Endpoint      | 說明           |
| ------ | ------------- | -------------- |
| GET    | `/map/nearby` | 搜尋附近餐廳   |
| GET    | `/map/county` | 依縣市搜尋餐廳 |

## 專案啟動

環境需求：

- JDK 25
- Maven
- MySQL 或 H2

完成資料庫連線及 JWT 相關設定後，執行：

```bash
mvn spring-boot:run
```

## API 文件

- API Version：v1.0.1
- API 數量：35
- Swagger UI：https://mogumogu-pick.onrender.com/swagger-ui/index.html#/

詳細請求參數、回傳格式及 API 測試請參考 Swagger UI。

## 資料來源與授權

本系統之縣市餐廳查詢功能使用交通部觀光署提供的政府開放資料，並透過後端進行資料擷取、整理與 API 串接。

| 項目         | 說明                                                            |
| ------------ | --------------------------------------------------------------- |
| 資料提供機關 | 交通部觀光署                                                    |
| 資料集名稱   | 餐飲 - 觀光資訊資料庫                                           |
| 資料標準     | 觀光資料標準 V2.1                                               |
| 資料來源     | [觀光多媒體開放資料](https://media.taiwan.net.tw/zh-tw/portal/) |
| 資料集網址   | [政府資料開放平臺](https://data.gov.tw/dataset/7779)            |
| 資料用途     | 台灣各縣市餐廳資料查詢                                          |
| 授權方式     | [政府資料開放授權條款－第1版](https://data.gov.tw/license)      |

此開放資料依政府資料開放授權條款（Open Government Data License）進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。
