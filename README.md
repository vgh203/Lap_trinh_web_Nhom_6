# 🎓 Student Management RESTful API

> **Tác giả:** N23DCCN163  
> **Stack:** Node.js · Express · MongoDB (Mongoose)  
> **Kiến trúc:** Routes → Controller → Service → Model

---

## 📁 Cấu trúc thư mục

```
student-management-api/
├── models/
│   └── Student.js              # Mongoose Schema & Model
├── routes/
│   └── student.routes.js       # Định nghĩa tất cả routes
├── controllers/
│   └── student.controller.js   # Nhận request, trả response
├── services/
│   └── student.service.js      # Business logic & tương tác DB
├── middlewares/
│   ├── logger.js               # Ghi log request/response time
│   ├── validateObjectId.js     # Kiểm tra MongoDB ObjectId hợp lệ
│   └── errorHandler.js         # Global error handler
├── app.js                      # Cấu hình Express
├── server.js                   # Entry point (kết nối DB + khởi động)
├── package.json
├── .env.example
└── README.md
```

---

## ⚙️ Cài đặt & Chạy dự án

### 1. Yêu cầu hệ thống

- **Node.js** >= 18.x
- **MongoDB** >= 6.x (local hoặc MongoDB Atlas)
- **npm** >= 9.x

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình biến môi trường

```bash
cp .env.example .env
```

Mở file `.env` và chỉnh sửa:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/student_management
NODE_ENV=development
```

> **MongoDB Atlas:** Thay `MONGODB_URI` bằng connection string của bạn:  
> `mongodb+srv://<user>:<password>@cluster.mongodb.net/student_management`

### 4. Khởi động server

```bash
# Production
npm start

# Development (tự reload với nodemon)
npm run dev
```

Nếu thành công, terminal sẽ hiển thị:
```
✅  Kết nối MongoDB thành công
🚀  Server đang chạy tại http://localhost:3000
```

---

## 📡 Danh sách API Endpoints

### CRUD Cơ Bản

| Method   | Endpoint                    | Mô tả                                |
|----------|-----------------------------|--------------------------------------|
| `POST`   | `/api/students`             | Tạo sinh viên mới                    |
| `GET`    | `/api/students`             | Danh sách (pagination + filter)      |
| `GET`    | `/api/students/:id`         | Chi tiết một sinh viên               |
| `PUT`    | `/api/students/:id`         | Cập nhật thông tin sinh viên         |
| `DELETE` | `/api/students/:id`         | Xóa mềm (isActive = false)           |

### Cập Nhật Điểm

| Method   | Endpoint                    | Mô tả                                |
|----------|-----------------------------|--------------------------------------|
| `PATCH`  | `/api/students/:id/score`   | Chỉ cập nhật điểm (0–100)            |

### API Nâng Cao

| Method | Endpoint                        | Mô tả                                |
|--------|---------------------------------|--------------------------------------|
| `GET`  | `/api/students/top?limit=5`     | Top sinh viên điểm cao nhất          |
| `GET`  | `/api/students/stats/avg`       | Điểm trung bình + thống kê           |
| `GET`  | `/api/students/search?q=keyword`| Tìm kiếm sinh viên theo tên          |

---

## 📋 Chi tiết từng API

### POST `/api/students` — Tạo sinh viên

**Request Body:**
```json
{
  "studentId": "SV001",
  "name": "Nguyễn Văn An",
  "email": "an.nguyen@example.com",
  "score": 85,
  "major": "IT",
  "enrollmentDate": "2023-09-01"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Tạo sinh viên thành công",
  "data": { ... }
}
```

---

### GET `/api/students` — Danh sách sinh viên

**Query Params:**

| Param   | Kiểu   | Mặc định | Mô tả                              |
|---------|--------|----------|------------------------------------|
| `page`  | number | 1        | Trang hiện tại                     |
| `limit` | number | 10       | Số bản ghi mỗi trang (tối đa 100) |
| `major` | string | -        | Lọc theo ngành (IT/Business/...)   |

**Ví dụ:** `GET /api/students?page=1&limit=5&major=IT`

**Response 200:**
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 5,
    "totalPages": 9,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

### PATCH `/api/students/:id/score` — Cập nhật điểm

**Request Body:**
```json
{ "score": 92 }
```

| HTTP Code | Trường hợp                         |
|-----------|------------------------------------|
| 200       | Cập nhật thành công                |
| 400       | Score không hợp lệ (ngoài 0–100)  |
| 404       | Không tìm thấy sinh viên           |

---

### GET `/api/students/stats/avg` — Thống kê điểm

**Response 200:**
```json
{
  "success": true,
  "data": {
    "averageScore": 74.5,
    "maxScore": 98,
    "minScore": 12,
    "totalStudents": 25
  }
}
```

---

## 🔧 Middleware

| Middleware        | Mô tả                                                    |
|-------------------|----------------------------------------------------------|
| `logger`          | Log `[timestamp] METHOD /url - STATUS \| Xms` cho mọi request |
| `validateObjectId`| Trả `400` nếu `:id` không phải MongoDB ObjectId hợp lệ  |
| `errorHandler`    | Bắt tất cả lỗi: ValidationError, DuplicateKey, CastError, v.v. |

---

## 📝 Ghi chú kỹ thuật

- **Soft Delete:** Route `DELETE` không xóa dữ liệu khỏi DB, chỉ set `isActive = false`. Tất cả các query `GET` đều tự động lọc `isActive: true`.
- **Route Order:** Các route tĩnh (`/top`, `/search`, `/stats/avg`) phải khai báo **trước** route động (`/:id`) để tránh Express parse nhầm.
- **Aggregation:** API `stats/avg` sử dụng MongoDB Aggregation Pipeline cho hiệu năng cao.
- **Regex Search:** API `search` dùng `RegExp` với flag `i` (case-insensitive) để tìm kiếm tương đối theo tên.
