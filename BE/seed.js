const bcrypt = require('bcryptjs');
const { sequelize, User, ServiceTransaction, NetworkLog, Ticket, Alert } = require('./models');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    console.log('[Seed] Đang khởi tạo dữ liệu mẫu cho Minh Tú Telecom...');

    // Recreate tables
    await sequelize.sync({ force: true });
    console.log('[Seed] Đã đồng bộ và làm sạch cơ sở dữ liệu.');

    // 1. Create Hashed Passwords
    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('password123', salt);

    // 2. Create Users (Admin, Manager, Staff)
    const admin = await User.create({
      name: 'Nguyễn Văn Admin',
      email: 'admin@minhtutelecom.com',
      passwordHash: defaultPasswordHash,
      role: 'Admin',
      code: 'NV000001',
      department: 'Ban Giám Đốc',
      phone: '0901 234 567',
      personalEmail: 'admin.personal@gmail.com',
      address: '1 Láng Hạ, Ba Đình, Hà Nội',
      bio: 'Quản trị viên tối cao hệ thống NOC Minh Tú Telecom.'
    });

    const manager = await User.create({
      name: 'Trần Thị Manager',
      email: 'manager@minhtutelecom.com',
      passwordHash: defaultPasswordHash,
      role: 'Manager',
      code: 'NV000002',
      department: 'Phòng Vận hành Mạng (NOC)',
      phone: '0902 345 678',
      personalEmail: 'manager.personal@gmail.com',
      address: '266 Đội Cấn, Ba Đình, Hà Nội',
      bio: 'Trưởng phòng NOC. Chịu trách nhiệm giám sát chất lượng hạ tầng và xử lý sự cố viễn thông quốc gia.'
    });

    const staffTech = await User.create({
      name: 'Lê Văn Kỹ Thuật',
      email: 'staff.technical@minhtutelecom.com',
      passwordHash: defaultPasswordHash,
      role: 'Staff',
      code: 'NV100234',
      department: 'Kỹ thuật NOC',
      phone: '0987 654 321',
      personalEmail: 'tech.staff@gmail.com',
      address: '99 Cầu Giấy, Hà Nội',
      bio: 'Kỹ sư NOC phụ trách giám sát luồng lưu lượng và ứng cứu sự cố mạng trục.'
    });

    const staffSales = await User.create({
      name: 'Phạm Thị Kinh Doanh',
      email: 'staff.sales@minhtutelecom.com',
      passwordHash: defaultPasswordHash,
      role: 'Staff',
      code: 'NV200987',
      department: 'Phòng Kinh doanh & Dịch vụ Khách hàng',
      phone: '0912 345 678',
      personalEmail: 'sales.staff@gmail.com',
      address: '12 Điện Biên Phủ, Hoàn Kiếm, Hà Nội',
      bio: 'Chuyên viên quản lý hợp đồng thuê kênh Leased Line và chăm sóc khách hàng doanh nghiệp.'
    });

    console.log('[Seed] Đã tạo thành công 4 tài khoản người dùng mẫu.');

    // 3. Generate Historical Data for the last 30 days
    const serviceTypes = ['FTTH Fiber', '4G Mobile', 'Leased Line', 'VoIP', 'IPTV'];
    const locations = [
      { name: 'Hà Nội - Cầu Giấy', device: 'Router-HN-01' },
      { name: 'Hà Nội - Ba Đình', device: 'Router-HN-02' },
      { name: 'TP.HCM - Quận 1', device: 'Router-SG-01' },
      { name: 'TP.HCM - Tân Bình', device: 'Router-SG-02' },
      { name: 'Đà Nẵng - Hải Châu', device: 'Router-DN-01' }
    ];

    const now = new Date();
    let transactionCount = 0;
    let logCount = 0;

    console.log('[Seed] Đang sinh dữ liệu lịch sử 30 ngày (Giao dịch và Chỉ số Mạng)...');

    for (let i = 29; i >= 0; i--) {
      const targetDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // A. Seed 2-3 Transactions per day
      const transactionsPerDay = Math.floor(Math.random() * 2) + 2; // 2 or 3
      for (let t = 0; t < transactionsPerDay; t++) {
        const selectedService = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
        
        // Setup price structures based on service
        let amount = 0;
        if (selectedService === 'FTTH Fiber') amount = 250000 + Math.floor(Math.random() * 5) * 50000; // 250k - 500k
        else if (selectedService === '4G Mobile') amount = 70000 + Math.floor(Math.random() * 10) * 15000; // 70k - 220k
        else if (selectedService === 'Leased Line') amount = 15000000 + Math.floor(Math.random() * 5) * 5000000; // 15M - 35M
        else if (selectedService === 'VoIP') amount = 1500000 + Math.floor(Math.random() * 3) * 500000; // 1.5M - 3M
        else amount = 120000 + Math.floor(Math.random() * 4) * 30000; // 120k - 240k

        // Set date to a random time on that day
        const transactionDate = new Date(targetDate);
        transactionDate.setHours(9 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60));

        await ServiceTransaction.create({
          transactionCode: 'TX' + Math.floor(10000000 + Math.random() * 90000000),
          customerName: `Khách hàng Doanh nghiệp ${100 + transactionCount}`,
          serviceType: selectedService,
          amount,
          paymentStatus: 'Paid',
          transactionDate
        });
        transactionCount++;
      }

      // B. Seed 3 Network Telemetry Logs per day
      for (let l = 0; l < 3; l++) {
        const loc = locations[Math.floor(Math.random() * locations.length)];
        
        // Standard normal metrics
        let bandwidth = 15.5 + Math.random() * 20.0; // 15.5 - 35.5 Gbps
        let latency = 8.0 + Math.random() * 12.0;    // 8 - 20ms
        let packetLoss = Math.random() * 0.15;       // 0 - 0.15%
        let status = 'Normal';

        // Add telemetry anomalies on specific days to show variations in trends
        if (i === 12 && l === 1) { // 12 days ago outage
          latency = 92.4;
          packetLoss = 4.2;
          status = 'Congested';
        } else if (i === 3 && l === 2) { // 3 days ago link down
          bandwidth = 1.2;
          latency = 180.5;
          packetLoss = 12.8;
          status = 'Down';
        }

        const logTimestamp = new Date(targetDate);
        logTimestamp.setHours(l * 8 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 60));

        await NetworkLog.create({
          deviceId: loc.device,
          location: loc.name,
          bandwidth,
          latency,
          packetLoss,
          status,
          timestamp: logTimestamp
        });
        logCount++;
      }
    }

    console.log(`[Seed] Đã tạo ${transactionCount} giao dịch thanh toán và ${logCount} bản ghi NetworkLog.`);

    // 4. Create support tickets (some open, some assigned, some resolved)
    console.log('[Seed] Đang sinh các yêu cầu báo hỏng hỗ trợ...');

    // Ticket 1: Active Critical Outage
    await Ticket.create({
      ticketCode: 'TK004812',
      customerName: 'Ngân hàng VietinBank - CN Cầu Giấy',
      customerPhone: '0243 789 654',
      issueType: 'Mất kết nối',
      description: 'Đứt kết nối cổng leased line cáp quang dự phòng trục Cầu Giấy - Láng Hạ. Báo đỏ thiết bị mạng quang.',
      severity: 'Critical',
      status: 'Open',
      assignedStaffId: staffTech.id
    });

    // Ticket 2: Active High Congestion
    await Ticket.create({
      ticketCode: 'TK008923',
      customerName: 'Công ty Cổ phần VNG',
      customerPhone: '0983 294 182',
      issueType: 'Mạng chậm',
      description: 'Băng thông trạm Tân Bình suy hao sâu, packet loss tăng cao từ 19h - 22h, ảnh hưởng dịch vụ Game Cloud.',
      severity: 'High',
      status: 'In Progress',
      assignedStaffId: staffTech.id
    });

    // Ticket 3: New Support Ticket
    await Ticket.create({
      ticketCode: 'TK001928',
      customerName: 'Anh Trần Hữu Hùng',
      customerPhone: '0904 883 273',
      issueType: 'Lỗi cấu hình',
      description: 'Lỗi không đổi được dải IP modem cấp mạng nội bộ, xung đột thiết bị IP Camera.',
      severity: 'Medium',
      status: 'Open',
      assignedStaffId: null
    });

    // Ticket 4: Resolved Ticket
    const ticketResolved = await Ticket.create({
      ticketCode: 'TK000213',
      customerName: 'Chị Mai Lan Hương',
      customerPhone: '0912 882 119',
      issueType: 'Hỏng thiết bị',
      description: 'Thiết bị Wifi ONU bị sét đánh cháy nguồn sau cơn mưa chiều qua.',
      severity: 'High',
      status: 'Resolved',
      assignedStaffId: staffTech.id,
      resolvedAt: new Date(Date.now() - 10 * 60 * 60 * 1000) // Resolved 10h ago
    });

    console.log('[Seed] Đã tạo thành công 4 yêu cầu báo hỏng mẫu.');

    // 5. Seed some system Alerts (anomalies)
    console.log('[Seed] Đang sinh các cảnh báo hệ thống NOC...');

    await Alert.create({
      alertType: 'Latency Outlier',
      severity: 'Warning',
      description: 'Độ trễ trung bình trạm Hà Nội - Cầu Giấy (Router-HN-01) vượt ngưỡng 55ms liên tiếp trong 10 phút.',
      status: 'Active',
      deviceId: 'Router-HN-01',
      timestamp: new Date(Date.now() - 20 * 60 * 1000) // 20 min ago
    });

    await Alert.create({
      alertType: 'High Outages',
      severity: 'Critical',
      description: 'Phát hiện sự cố sụt giảm kết nối quang liên tục trên tuyến cáp trục HN-DN-SG. Cảnh báo sập kênh liên tỉnh.',
      status: 'Active',
      timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 min ago
    });

    await Alert.create({
      alertType: 'Link Down',
      severity: 'Critical',
      description: 'Đường truyền dự phòng hướng quốc tế IA (Intra-Asia) bị sập. Lưu lượng tải tự động chuyển tuyến APG.',
      status: 'Cleared',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    });

    console.log('[Seed] Dữ liệu mẫu đã được ghi nhận hoàn thành thành công!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Lỗi trong quá trình seeding dữ liệu:', error.message);
    process.exit(1);
  }
};

seedDatabase();
