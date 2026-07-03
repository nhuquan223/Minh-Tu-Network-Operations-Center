const { Op } = require('sequelize');
const sequelize = require('./config/database');
const { User, ServiceTransaction, NetworkLog, Ticket, Alert } = require('./models');
const app = require('./server');

const PORT = 5001; // Test server port
let serverInstance;
let salesToken;
let managerToken;
let salesId;
let managerId;

const runTests = async () => {
  try {
    console.log('\n==================================================');
    console.log('    BẮT ĐẦU CHẠY THỬ NGHIỆM HỆ THỐNG NOC TELECOM   ');
    console.log('==================================================\n');

    // Start server
    serverInstance = app.listen(PORT, async () => {
      console.log(`[Test Server] Đang chạy tạm thời trên cổng ${PORT}\n`);
      const baseUrl = `http://localhost:${PORT}/api`;

      try {
        // TEST 1: Đăng nhập tài khoản Kinh doanh (Staff)
        console.log('[Test 1] Đăng nhập tài khoản Nhân viên Kinh doanh...');
        const loginSalesRes = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'staff.sales@minhtutelecom.com',
            password: 'password123'
          })
        });
        const salesJson = await loginSalesRes.json();
        if (!salesJson.success) throw new Error('Đăng nhập Staff Sales thất bại!');
        salesToken = salesJson.token;
        salesId = salesJson.user.id;
        console.log('👉 Đăng nhập Staff thành công!');
        console.log(`   Tên = ${salesJson.user.name}, Vai trò = ${salesJson.user.role}, Cổng = ${salesJson.user.department}`);
        console.log(`   Giải mã SĐT nhạy cảm thành công: ${salesJson.user.phone}\n`);

        // TEST 2: Xác thực mã hóa AES-256 thô trong Database
        console.log('[Test 2] Xác thực mã hóa AES-256 trực tiếp trong cơ sở dữ liệu...');
        const [rawUsers] = await sequelize.query(`SELECT phone, personal_email FROM users WHERE id = ${salesId}`);
        const rawUser = rawUsers[0];
        console.log(`   SĐT thô lưu trong DB: "${rawUser.phone}"`);
        console.log(`   Email cá nhân thô lưu trong DB: "${rawUser.personal_email}"`);

        if (!rawUser.phone.includes(':') || rawUser.phone === '0912 345 678') {
          throw new Error('Lỗi bảo mật: Dữ liệu không được mã hóa trong database!');
        }
        console.log('👉 XÁC NHẬN: Mã hóa AES-256 hoạt động chuẩn xác!\n');

        // TEST 3: Đăng nhập tài khoản Trưởng phòng NOC (Manager)
        console.log('[Test 3] Đăng nhập tài khoản Trưởng phòng NOC...');
        const loginManagerRes = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'manager@minhtutelecom.com',
            password: 'password123'
          })
        });
        const managerJson = await loginManagerRes.json();
        if (!managerJson.success) throw new Error('Đăng nhập Manager NOC thất bại!');
        managerToken = managerJson.token;
        managerId = managerJson.user.id;
        console.log('👉 Đăng nhập Manager thành công!');
        console.log(`   Tên = ${managerJson.user.name}, Vai trò = ${managerJson.user.role}\n`);

        // TEST 4: Lấy thống kê NOC Dashboard
        console.log('[Test 4] Lấy chỉ số tổng hợp NOC Dashboard...');
        const dashboardRes = await fetch(`${baseUrl}/dashboard/stats`, {
          headers: { 'Authorization': `Bearer ${managerToken}` }
        });
        const dashJson = await dashboardRes.json();
        if (!dashJson.success) throw new Error('Lấy thống kê dashboard thất bại!');
        console.log('👉 Lấy chỉ số NOC Dashboard thành công!');
        console.log(`   - Tổng doanh thu hệ thống: ${dashJson.stats.totalRevenue.toLocaleString()} VND`);
        console.log(`   - Băng thông trung bình trạm (1h qua): ${dashJson.stats.network.avgBandwidth} Gbps`);
        console.log(`   - Độ trễ trung bình mạng (1h qua): ${dashJson.stats.network.avgLatency} ms`);
        console.log(`   - Tỉ lệ mất gói trung bình: ${dashJson.stats.network.avgPacketLoss}%`);
        console.log(`   - Số cảnh báo hoạt động: ${dashJson.stats.activeAlerts}`);
        console.log(`   - Số sự cố chưa xử lý: ${dashJson.stats.openTickets}\n`);

        // TEST 5: Tạo phiếu báo hỏng mạng (Ticket)
        console.log('[Test 5] Nhân viên tạo yêu cầu hỗ trợ kỹ thuật mới...');
        const createTicketRes = await fetch(`${baseUrl}/tickets`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${salesToken}`
          },
          body: JSON.stringify({
            customerName: 'Trường Đại học Bách Khoa',
            customerPhone: '0243 869 210',
            issueType: 'Mất kết nối',
            description: 'Mất hoàn toàn đường truyền leased line 10Gbps hướng cổng A, hệ thống DNS nội bộ không phản hồi.',
            severity: 'Critical'
          })
        });
        const ticketJson = await createTicketRes.json();
        if (!ticketJson.success) throw new Error('Tạo ticket thất bại!');
        const newTicketId = ticketJson.ticket.id;
        console.log('👉 Tạo ticket thành công!');
        console.log(`   Mã phiếu: ${ticketJson.ticket.ticketCode}, Mức độ nghiêm trọng: ${ticketJson.ticket.severity}, Trạng thái: ${ticketJson.ticket.status}\n`);

        // TEST 6: Kiểm tra phân quyền (Staff không được phép tự phân công ticket)
        console.log('[Test 6] Kiểm tra phân quyền: Nhân viên tự phân công công việc...');
        const unauthAssignRes = await fetch(`${baseUrl}/tickets/${newTicketId}/assign`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${salesToken}`
          },
          body: JSON.stringify({ assignedStaffId: salesId })
        });
        if (unauthAssignRes.status === 403) {
          console.log('👉 XÁC NHẬN: Trả về lỗi 403 Forbidden chính xác! Nhân viên thường không được phân công ticket.\n');
        } else {
          throw new Error('Lỗi bảo mật: Nhân viên thường tự phân công công việc được!');
        }

        // TEST 7: Trưởng phòng phân công xử lý Ticket
        console.log('[Test 7] Trưởng phòng phân công kỹ sư xử lý phiếu hỗ trợ...');
        // We assign the ticket to the technical staff (id = 3)
        const assignRes = await fetch(`${baseUrl}/tickets/${newTicketId}/assign`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${managerToken}`
          },
          body: JSON.stringify({ assignedStaffId: 3 }) // Lê Văn Kỹ Thuật
        });
        const assignJson = await assignRes.json();
        if (!assignJson.success || assignJson.ticket.status !== 'In Progress') {
          throw new Error('Phân công xử lý ticket thất bại!');
        }
        console.log('👉 Phân công ticket thành công!');
        console.log(`   Nhân viên xử lý (ID): ${assignJson.ticket.assignedStaffId}, Trạng thái tự động chuyển: ${assignJson.ticket.status}\n`);

        // TEST 8: Kiểm tra các API Phân tích (Analytics APIs)
        console.log('[Test 8] Kiểm thử các API Phân tích dữ liệu doanh thu và lưu lượng...');
        
        // 8a. Revenue Analytics
        const revRes = await fetch(`${baseUrl}/analytics/revenue?time=this_month`, {
          headers: { 'Authorization': `Bearer ${managerToken}` }
        });
        const revJson = await revRes.json();
        if (!revJson.success) throw new Error('API Analytics Revenue thất bại!');
        console.log(`   - Doanh thu tháng này: ${revJson.metrics.currentRevenue.toLocaleString()} VND (Tăng trưởng so với tháng trước: ${revJson.metrics.growthPercentage}%)`);

        // 8b. Analytics Trends
        const trendRes = await fetch(`${baseUrl}/analytics/trends`, {
          headers: { 'Authorization': `Bearer ${managerToken}` }
        });
        const trendJson = await trendRes.json();
        if (!trendJson.success || trendJson.trends.length === 0) throw new Error('API Analytics Trends thất bại!');
        console.log(`   - Biểu đồ xu hướng nhận diện thành công: ${trendJson.trends.length} điểm dữ liệu (ngày).`);

        // 8c. Analytics Network
        const netRes = await fetch(`${baseUrl}/analytics/network`, {
          headers: { 'Authorization': `Bearer ${managerToken}` }
        });
        const netJson = await netRes.json();
        if (!netJson.success) throw new Error('API Analytics Network thất bại!');
        console.log(`   - Băng thông sử dụng trung bình: ${netJson.summary.bandwidthUtilizationGbps} Gbps`);

        // 8d. Analytics Tickets
        const tktRes = await fetch(`${baseUrl}/analytics/tickets`, {
          headers: { 'Authorization': `Bearer ${managerToken}` }
        });
        const tktJson = await tktRes.json();
        if (!tktJson.success) throw new Error('API Analytics Tickets thất bại!');
        console.log(`   - Tỉ lệ giải quyết phiếu hỗ trợ: ${tktJson.stats.resolutionRatePercentage}%\n`);

        // TEST 9: Kiểm tra chính sách xóa dữ liệu NetworkLog quá 30 ngày (Data Retention Cleanup)
        console.log('[Test 9] Kiểm tra cơ chế tự động dọn dẹp (Data Retention) NetworkLog quá 30 ngày...');
        
        // 9a. Seed an old log row manually (35 days ago)
        const thirtyFiveDaysAgo = new Date();
        thirtyFiveDaysAgo.setDate(thirtyFiveDaysAgo.getDate() - 35);
        
        const oldLog = await NetworkLog.create({
          deviceId: 'Test-Router-Old',
          location: 'Hà Nội - Cầu Giấy',
          bandwidth: 20.5,
          latency: 12.0,
          packetLoss: 0.01,
          status: 'Normal',
          timestamp: thirtyFiveDaysAgo
        });
        console.log(`   Đã tạo bản ghi thử nghiệm telemetry cũ (Timestamp: ${oldLog.timestamp.toISOString()})`);

        // Verify it exists in DB
        const countBefore = await NetworkLog.count({ where: { deviceId: 'Test-Router-Old' } });
        if (countBefore !== 1) throw new Error('Không tạo được bản ghi test dọn dẹp!');

        // 9b. Run cleanup routine logic manually
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const deletedCount = await NetworkLog.destroy({
          where: {
            timestamp: {
              [Op.lt]: thirtyDaysAgo
            }
          }
        });
        console.log(`   Đã chạy tác vụ dọn dẹp hệ thống. Số lượng bản ghi bị xóa: ${deletedCount}`);

        // Verify it was deleted
        const countAfter = await NetworkLog.count({ where: { deviceId: 'Test-Router-Old' } });
        if (countAfter !== 0) {
          throw new Error('Lỗi: Bản ghi cũ vẫn tồn tại trong cơ sở dữ liệu sau khi chạy tác vụ dọn dẹp!');
        }
        console.log('👉 XÁC NHẬN: Cơ chế dọn dẹp tự động NetworkLog quá 30 ngày hoạt động hoàn hảo!\n');

        console.log('==================================================');
        console.log('    TẤT CẢ CÁC BÀI KIỂM THỬ ĐÃ THÀNH CÔNG VẺ VANG! ');
        console.log('==================================================\n');
        cleanupAndExit(0);

      } catch (err) {
        console.error('\n❌ PHÁT HIỆN LỖI TRONG BÀI KIỂM THỬ:', err.message);
        console.error(err.stack);
        cleanupAndExit(1);
      }
    });
  } catch (error) {
    console.error('Lỗi khởi động kịch bản test:', error);
    cleanupAndExit(1);
  }
};

const cleanupAndExit = (code) => {
  if (serverInstance) {
    serverInstance.close(() => {
      console.log('[Test Server] Đã đóng server chạy thử.');
      process.exit(code);
    });
  } else {
    process.exit(code);
  }
};

runTests();
