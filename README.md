# 🌐 MT Telecom - Network Operations Center (NOC)

![NOC Dashboard Preview](https://img.shields.io/badge/Status-Active-success)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18-339933?logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Railway-336791?logo=postgresql)

Hệ thống điều hành mạng (Network Operations Center) dành riêng cho **Minh Tú Telecom**. Dự án cung cấp một giao diện quản trị (Dashboard) hiện đại, chuyên nghiệp giúp theo dõi, điều phối và quản lý toàn bộ nhân sự, sự cố mạng và hiệu suất hệ thống.

---

## ✨ Tính năng nổi bật

### 1. Phân quyền và Bảo mật (RBAC)
- **Role-based Access Control:** Phân cấp quyền hạn rõ ràng (Admin, Manager, Staff).
- Quản lý danh sách nhân viên: Thêm mới, chỉnh sửa và khóa/mở khóa tài khoản (Soft Delete).
- Thuật toán băm mật khẩu `bcryptjs` và xác thực phiên đăng nhập bằng `JWT (JSON Web Token)`.

### 2. Giao diện Hiện đại (Modern UI)
- Thiết kế **Glassmorphism** sang trọng, mượt mà với nhiều hiệu ứng micro-interactions.
- Hỗ trợ giao diện **Sáng/Tối (Light/Dark Mode)** tích hợp sẵn, bảo vệ mắt khi trực đêm.
- Tự động thay đổi ngôn ngữ (Tiếng Việt / Tiếng Anh) trên toàn hệ thống.
- Reponsive 100%, hoạt động hoàn hảo trên cả Desktop và thiết bị di động.

### 3. Quản lý Dữ liệu (Database)
- Sử dụng **PostgreSQL** (lưu trữ đám mây trên nền tảng Railway).
- Tương tác với CSDL qua ORM **Sequelize**, tự động tạo bảng và đồng bộ cấu trúc dữ liệu.
- Tính năng xuất báo cáo danh sách nhân sự định dạng JSON/CSV.

---

## 🛠️ Công nghệ sử dụng

**Frontend (Client)**
- React.js (Vite)
- CSS thuần (Vanilla CSS) với biến hệ thống (CSS Variables)
- Lucide React (Bộ icon chuẩn quốc tế)
- Axios (HTTP Client)
- React Router DOM (Điều hướng)

**Backend (Server)**
- Node.js & Express.js
- Sequelize ORM
- PostgreSQL (Database)
- Bcryptjs (Mã hóa mật khẩu)
- JSON Web Token (Bảo mật phiên đăng nhập)
- Crypto (Mã hóa dữ liệu nhạy cảm theo chuẩn AES-256-CBC)

---

## 🚀 Hướng dẫn cài đặt và chạy nội bộ

Yêu cầu môi trường: Cài đặt sẵn Node.js (>= 18) và Git.

### 1. Clone dự án
```bash
git clone https://github.com/nhuquan223/Minh-Tu-Network-Operations-Center.git
cd Minh-Tu-Network-Operations-Center
```

### 2. Khởi chạy Backend
Mở một terminal mới và chạy:
```bash
cd BE
npm install
# Tạo file .env và điền các thông tin kết nối DB (Postgres URI), JWT_SECRET...
npm run dev
```

### 3. Khởi chạy Frontend
Mở một terminal khác và chạy:
```bash
cd FE
npm install
npm run dev
```

Truy cập `http://localhost:5173` trên trình duyệt để trải nghiệm ứng dụng.

---

## 📸 Cấu trúc Thư mục

```text
Minh-Tu-Network-Operations-Center/
├── BE/                      # Backend (Node.js/Express)
│   ├── config/              # Cấu hình CSDL PostgreSQL
│   ├── middleware/          # Middleware (Auth, Admin Protect)
│   ├── models/              # Sequelize Models (User, Ticket,...)
│   ├── routes/              # API Endpoints (auth, users, tickets, network)
│   ├── utils/               # Công cụ hỗ trợ (crypto)
│   ├── .env                 # Biến môi trường
│   └── server.js            # Entry point của Backend
│
└── FE/                      # Frontend (React/Vite)
    ├── src/
    │   ├── api/             # Cấu hình Axios Interceptors
    │   ├── components/      # UI Components (Sidebar, Navbar, Layout)
    │   ├── context/         # React Context (Auth, Theme, Language)
    │   ├── pages/           # Các trang (Dashboard, Users, Login)
    │   ├── styles/          # Hệ thống CSS Design System
    │   ├── App.jsx          # Router tổng của ứng dụng
    │   └── main.jsx         # Entry point của Frontend
    ├── package.json
    └── vite.config.js
```

---

*Được phát triển trong quá trình Thực tập tốt nghiệp.* 🎓
