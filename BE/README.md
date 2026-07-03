# Backend & API Analytics - Hệ thống Giám sát & Vận hành NOC (Minh Tú Telecom)

Thư mục `BE` chứa mã nguồn Backend và Cơ sở dữ liệu của ứng dụng giám sát hạ tầng và quản lý giao dịch viễn thông **Minh Tú Telecom**. Hệ thống hỗ trợ thu thập dữ liệu đo lường chất lượng mạng thời gian thực (telemetry), quản lý sự cố (tickets) và thống kê chỉ số kinh doanh phục vụ hiển thị trên Analytics Dashboard.

---

## 🛠️ Công nghệ sử dụng
- **Runtime**: Node.js (Express framework)
- **Database**: PostgreSQL (CSDL sản xuất chính) và SQLite (tệp `database.sqlite` dự phòng chạy thử nghiệm local). Tích hợp linh hoạt qua Sequelize ORM.
- **Xác thực**: JWT (JSON Web Token) cho cơ chế Authentication/Authorization.
- **Tác vụ nền**: `node-cron` lập lịch quét cảnh báo và tự động dọn dẹp dữ liệu.
- **Bảo mật**:
  - `bcryptjs`: Hashing mật khẩu nhân viên.
  - `crypto` (Node.js): Mã hóa đầu cuối AES-256-CBC đối với thông tin nhạy cảm.
  - `helmet`: Tự động tiêm các HTTP headers phòng thủ.
  - `cors`: Cấu hình giới hạn tên miền truy cập vào API.

---

## 🚀 Hướng dẫn cài đặt & Chạy ứng dụng

### 1. Khởi tạo môi trường
Cài đặt các gói phụ thuộc (dependencies):
```bash
# Trên Windows PowerShell (nếu bị chặn script):
npm.cmd install

# Trên hệ điều hành khác hoặc Command Prompt:
npm install
```

### 2. Cấu hình biến môi trường
Tạo tệp cấu hình `.env` từ file mẫu `.env.example`:
```bash
cp .env.example .env
```
Mặc định hệ thống chạy ở chế độ **SQLite cục bộ** để nhà phát triển có thể chạy thử ngay mà không cần cài đặt PostgreSQL. Để chuyển sang **PostgreSQL**, hãy sửa `DB_DIALECT=postgres` trong `.env` và nhập các thông số kết nối (`DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`).

### 3. Tạo cơ sở dữ liệu và dữ liệu mẫu (Seeding)
Chạy script seed để khởi tạo toàn bộ cấu trúc bảng và nạp dữ liệu lịch sử 30 ngày (bao gồm các giao dịch, telemetry đo mạng, ticket sự cố và cảnh báo mẫu):
```bash
npm run seed
```
**Tài khoản mẫu mặc định (Mật khẩu chung: `password123`):**
*   **Trưởng phòng NOC (Manager)**: `manager@minhtutelecom.com`
*   **Nhân viên Kinh doanh (Staff)**: `staff.sales@minhtutelecom.com`
*   **Kỹ sư NOC (Staff)**: `staff.technical@minhtutelecom.com`
*   **Quản trị viên (Admin)**: `admin@minhtutelecom.com`

### 4. Khởi động Server phát triển
```bash
npm run dev
# Hoặc khởi động server chính thức:
npm start
```
Server chạy trên cổng `5000` (hoặc cổng cấu hình trong `.env`).

### 5. Chạy kiểm thử tự động
Hệ thống đã viết sẵn bộ test tự động kiểm thử 9 bước bao gồm: Đăng nhập, Kiểm tra mã hóa trực tiếp trong Database, Kiểm tra phân quyền truy cập, Tạo ticket, Giao việc, Kiểm thử các API phân tích doanh thu/lưu lượng mạng, và tác vụ dọn dẹp dữ liệu cũ quá 30 ngày:
```bash
npm test
```

---

## 🔒 Kiến trúc Bảo mật & Mã hóa dữ liệu

### 1. Mã hóa dữ liệu nhạy cảm AES-256-CBC
Thông tin cá nhân của nhân viên bao gồm **Số điện thoại (phone)** và **Email cá nhân (personalEmail)** được mã hóa tự động trước khi lưu xuống cơ sở dữ liệu và tự động giải mã khi lấy ra qua API:
- **Thuật toán**: AES-256-CBC với vector khởi tạo ngẫu nhiên (IV) 16-byte cho mỗi lần mã hóa.
- Định dạng lưu trữ: `iv:ciphertext` trong cột database giúp chống lại các cuộc tấn công phân tích mẫu.
- **Triển khai**: Xem tại file [crypto.js](file:///d:/Internship%20Report Project/BE/utils/crypto.js) và tích hợp thông qua Sequelize getters/setters tại model [User.js](file:///d:/Internship%20Report Project/BE/models/User.js).

### 2. Phân quyền người dùng dựa trên vai trò (RBAC)
Hệ thống chia làm 3 nhóm quyền chính sử dụng token JWT gửi qua header `Authorization: Bearer <token>`:
- **Admin**: Quyền hạn tối cao trên hệ thống.
- **Manager**: Giám sát NOC, phân công công việc xử lý sự cố viễn thông (Tickets), và giải tỏa các cảnh báo (Alerts).
- **Staff**: Nhân viên thực hiện các tác vụ cập nhật tiến độ công việc, nạp giao dịch mới, cập nhật hồ sơ cá nhân.

---

## ⚙️ Tác vụ chạy ẩn & Cơ chế Dọn dẹp dữ liệu (Retention Task)

Hệ thống lập lịch nền sử dụng `node-cron` chạy tự động tại [alertScheduler.js](file:///d:/Internship%20Report%20Project/BE/services/alertScheduler.js):
1.  **Quét bất thường trạm & Cảnh báo tự động (Mỗi 1 phút)**:
    *   Tính toán độ trễ (latency) và tỉ lệ mất gói (packet loss) trung bình trong 5 phút gần nhất của toàn mạng. Nếu độ trễ vượt **50ms** hoặc tỉ lệ mất gói vượt **2%**, hệ thống sẽ tự động chèn cảnh báo hoạt động `Latency Outlier` hoặc `Link Down` vào bảng `alerts`.
    *   Quét danh sách sự cố chưa xử lý. Nếu số lượng ticket báo lỗi `Critical` chưa xử lý vượt quá **3**, hệ thống tự động tạo cảnh báo `High Outages`.
2.  **Dọn dẹp NetworkLog quá 30 ngày (Mỗi ngày lúc 00:00)**:
    *   Tự động quét và xóa sạch các bản ghi lưu lượng mạng `NetworkLog` cũ hơn 30 ngày nhằm kiểm soát kích thước cơ sở dữ liệu viễn thông, chống phình to hạ tầng lưu trữ.

---

## 🌐 Hướng dẫn cấu hình hạ tầng HTTPS & Thắt chặt kết nối SSH

### 1. Cài đặt chứng chỉ SSL/HTTPS (Nginx Proxy đề xuất)
Trong môi trường Production, nên chạy ứng dụng Node.js phía sau máy chủ proxy ngược **Nginx** để đảm bảo hiệu suất và dễ quản lý SSL:
```nginx
server {
    listen 443 ssl;
    server_name api.minhtutelecom.com;

    ssl_certificate /etc/letsencrypt/live/api.minhtutelecom.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.minhtutelecom.com/privkey.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 2. Thắt chặt kết nối SSH của Server
Thay đổi các tham số trong `/etc/ssh/sshd_config` trên VPS/Server để ngăn chặn tấn công mạng:
- **Tắt đăng nhập bằng mật khẩu**: Chỉ sử dụng SSH Key.
  ```bash
  PasswordAuthentication no
  PubkeyAuthentication yes
  ```
- **Thay đổi cổng SSH mặc định**: Đổi cổng `22` sang một cổng ngẫu nhiên khác (ví dụ: `2289`).
  ```bash
  Port 2289
  ```
- **Thiết lập Tường lửa (UFW)**:
  ```bash
  sudo ufw default deny incoming
  sudo ufw default allow outgoing
  sudo ufw allow 2289/tcp   # SSH Port mới
  sudo ufw allow 80/tcp     # HTTP (Let's Encrypt)
  sudo ufw allow 443/tcp    # HTTPS
  sudo ufw enable
  ```
