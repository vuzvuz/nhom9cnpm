# BlueMoon Backend (Sprint 1 + Sprint 2 + Sprint 3)

Backend Node.js + Express + MySQL cho hệ thống quản lý chung cư BlueMoon:
- **Sprint 1:** Hộ gia đình, nhân khẩu và đăng nhập/đổi mật khẩu.
- **Sprint 2:** Danh mục khoản thu (US-04), tự động lập bảng thu phí hằng tháng (US-05), xác nhận thanh toán tiền mặt & Audit Log (US-06).
- **Sprint 3:** Quản lý biến động tạm trú/tạm vắng (US-03) và báo cáo thống kê thu phí & công nợ (US-07).

## Yêu cầu

- Node.js 18 trở lên (khuyến nghị Node.js 20+)
- MySQL 8 (đang chạy ở `localhost:3306`)
- Git Bash hoặc terminal tương đương

## Cấu trúc thư mục

```
backend/
├── database/
│   ├── schema.sql             # Tạo database và toàn bộ bảng (Sprint 1 + Sprint 2 + Sprint 3)
│   ├── migration_sprint2.sql  # Chỉ thêm các bảng Sprint 2 nếu đã có DB Sprint 1
│   ├── migration_sprint3.sql  # Chỉ thêm bảng Sprint 3 nếu đã có DB Sprint 2
│   └── createAccount.js       # Script tạo tài khoản đăng nhập
├── src/
│   ├── config/                # Kết nối MySQL
│   ├── controllers/           # Nhận request, trả response
│   ├── services/              # Xử lý nghiệp vụ, transaction, Audit Log, truy vấn DB
│   ├── routes/                # Khai báo API
│   ├── middlewares/           # Kiểm tra đăng nhập (requireAuth)
│   ├── utils/                 # AppError, asyncHandler, feeValidation
│   ├── app.js                 # Cấu hình Express, session, routes
│   └── server.js              # Điểm khởi chạy
├── tests/                     # Unit tests (node --test)
├── .env                       # Cấu hình cá nhân (KHÔNG commit)
└── package.json
```

## Cài đặt và chạy

### 1. Cài thư viện

```bash
cd backend
npm install
```

### 2. Tạo / Cập nhật database

- **Nếu cài mới từ đầu:** chạy `database/schema.sql`:

```bash
mysql -u root -p < database/schema.sql
```

- **Nếu đã có database `bluemoon_sprint1` từ Sprint 1:** chạy `database/migration_sprint2.sql` rồi `database/migration_sprint3.sql`.
- **Nếu đã có database `bluemoon_sprint1` từ Sprint 2:** chỉ cần chạy `database/migration_sprint3.sql`:

```bash
mysql -u root -p < database/migration_sprint3.sql
```

Kiểm tra:

```sql
USE bluemoon_sprint1;
SHOW TABLES;
```

Phải thấy đủ các bảng:
- Sprint 1: `accounts`, `households`, `residents` (và `sessions` tự tạo khi server chạy).
- Sprint 2: `fees`, `fee_sheets`, `fee_sheet_items`, `charges`, `receipts`, `audit_logs`.
- Sprint 3: `residency_records`.

### 3. Tạo file `.env`

Tạo `backend/.env` (không commit file này):

```
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=mat_khau_mysql_cua_ban
DB_NAME=bluemoon_sprint1

SESSION_SECRET=mot_chuoi_ngau_nhien_dai
```

### 4. Tạo tài khoản đăng nhập

```bash
node database/createAccount.js admin 'BlueMoon123!' "Quản trị viên"
```

### 5. Chạy test và server

```bash
npm test
npm run dev
```

Kiểm tra nhanh: mở `http://localhost:5000/api/health`.

## Danh sách API

### Sprint 1 — Hệ thống, Hộ gia đình, Nhân khẩu

| Method | Đường dẫn | Mô tả | Thành công | Đăng nhập |
|---|---|---|---|---|
| GET | `/api/health` | Kiểm tra server | 200 | Không |
| POST | `/api/auth/login` | Đăng nhập (`username`, `password`) | 200 | Không |
| GET | `/api/auth/session` | Lấy phiên hiện tại | 200 / 401 | Không |
| POST | `/api/auth/logout` | Đăng xuất | 204 | Không |
| POST | `/api/auth/change-password` | Đổi mật khẩu | 204 | Có |
| GET | `/api/households` | Danh sách hộ, hỗ trợ `?q=` | 200 | Có |
| POST | `/api/households` | Thêm hộ | 201 | Có |
| GET | `/api/residents` | Danh sách nhân khẩu, hỗ trợ `?householdId=` | 200 | Có |
| POST | `/api/residents` | Thêm nhân khẩu | 201 | Có |
| PUT | `/api/residents/:id` | Sửa nhân khẩu | 200 | Có |

### Sprint 2 — Danh mục khoản thu, Bảng phí tháng, Thu phí

| Method | Đường dẫn | Mô tả | Thành công | Đăng nhập |
|---|---|---|---|---|
| GET | `/api/fees` | Danh mục khoản thu, hỗ trợ `?q=&type=` | 200 | Có |
| POST | `/api/fees` | Tạo khoản thu (`name`, `type`, `rate`, `start`, `end`, `note`) | 201 | Có |
| PATCH | `/api/fees/:id` | Cập nhật khoản thu | 200 | Có |
| POST | `/api/fee-sheets/preview` | Xem trước bảng phí tháng (`period`) | 200 | Có |
| POST | `/api/fee-sheets` | Lập bảng phí tháng chính thức (`period`) | 201 | Có |
| GET | `/api/fee-sheets/:period` | Lấy bảng phí tháng đã lập | 200 | Có |
| GET | `/api/charges` | Danh sách dòng phải thu (`?period=&q=&status=`) | 200 | Có |
| POST | `/api/charges/:id/receipt` | Xác nhận thu tiền mặt (`method`) + ghi Audit Log | 201 | Có |

### Sprint 3 — Tạm trú / Tạm vắng & Báo cáo thống kê

| Method | Đường dẫn | Mô tả | Thành công | Đăng nhập |
|---|---|---|---|---|
| GET | `/api/residents` | Mở rộng thêm `residencyStatus` (`Thường trú` / `Tạm trú` / `Tạm vắng`) | 200 | Có |
| GET | `/api/residency-records` | Danh sách tạm trú/tạm vắng (`?q=&type=&term=&from=&to=`) | 200 | Có |
| GET | `/api/residency-records/:id` | Chi tiết một hồ sơ cư trú | 200 | Có |
| POST | `/api/residency-records` | Đăng ký tạm trú/tạm vắng (hỗ trợ `requestId` idempotent, chặn chồng lấn) | 201 / 200 | Có |
| GET | `/api/reports/fees` | Báo cáo thu phí (`?mode=month\|range&period=&from=&to=&feeId=&q=&status=`) | 200 | Có |
| GET | `/api/reports/debts` | Báo cáo công nợ (`?mode=month\|range&period=&from=&to=&feeId=&q=`) | 200 | Có |

### Mã lỗi

| Mã | Ý nghĩa |
|---|---|
| 401 | Chưa đăng nhập, phiên hết hạn hoặc sai thông tin đăng nhập |
| 404 | Không tìm thấy hồ sơ / khoản thu / bảng phí / dòng phí |
| 409 | Trùng số căn hộ, trùng tên khoản thu, kỳ đã lập bảng, hoặc khoản phí đã được thu |
| 422 | Dữ liệu không hợp lệ |

Định dạng lỗi: `{ "message": "...", "fields": { "tenTruong": "..." } }`

## Kết nối từ Frontend

- Backend: `http://localhost:5000`, Frontend: `http://localhost:5173` (CORS đã cấu hình `credentials: true`).
- Mọi `fetch` từ Frontend phải gửi kèm `credentials: "include"` để giữ cookie phiên.
