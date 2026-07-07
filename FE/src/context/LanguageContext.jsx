import { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  vi: {
    // Sidebar
    'nav.dashboard': 'Tổng Quan',
    'nav.network': 'Bản Đồ Mạng',
    'nav.tickets': 'Quản Lý Sự Cố',
    'nav.users': 'Quản Lý Nhân Sự',
    'nav.settings': 'Cài Đặt',
    'nav.logout': 'Đăng Xuất',
    'sidebar.title': 'MINH TÚ',
    
    // Settings
    'settings.title': 'Cấu Hình Hệ Thống',
    'settings.subtitle': 'Tùy chỉnh thông báo, giao diện và quản lý dữ liệu giám sát của bạn.',
    'settings.ui_lang': 'Giao Diện & Ngôn Ngữ',
    'settings.theme': 'Chế độ giao diện (Theme)',
    'settings.theme_desc': 'Thay đổi giữa chế độ sáng (light) và tối (dark).',
    'settings.theme_light': 'Bật chế độ Sáng',
    'settings.theme_dark': 'Bật chế độ Tối',
    'settings.lang': 'Ngôn ngữ hiển thị',
    'settings.lang_desc': 'Ngôn ngữ hiển thị chính trên bảng điều khiển NOC.',
    'settings.notif': 'Cài Đặt Thông Báo & Cảnh Báo',
    'settings.notif_system': 'Cảnh báo hệ thống (SMS/Email)',
    'settings.notif_system_desc': 'Gửi email/SMS ngay khi có sự cố khẩn cấp mức High/Critical.',
    'settings.notif_sec': 'Cảnh báo bảo mật hệ thống',
    'settings.notif_sec_desc': 'Thông báo ứng dụng khi phát hiện lưu lượng mạng bất thường hoặc DDoS.',
    'settings.resources': 'Tài Nguyên & Tải Về',
    'settings.resources_desc': 'Tải xuống sổ tay vận hành mạng NOC và các hướng dẫn xử lý sự cố.',
    'settings.export_desc': 'Xuất log dữ liệu sự cố và lịch sử truy cập hệ thống để làm báo cáo cuối kỳ.',
    'settings.export_btn': 'Xuất dữ liệu NOC (JSON)',

    // Header
    'header.greeting': 'Chào,',
    
    // Dashboard
    'dash.title': 'Tổng Quan Mạng',
    'dash.subtitle': 'Giám sát trực tiếp trạng thái và thông số hạ tầng',
    'dash.total_nodes': 'Tổng Thiết Bị',
    'dash.alerts': 'Cảnh Báo (24h)',
    'dash.tickets': 'Yêu Cầu Mở',
    'dash.uptime': 'Độ Ổn Định (Uptime)',
    'dash.recent_alerts': 'Cảnh Báo Gần Đây',
    'dash.performance': 'Hiệu Suất & Băng Thông',

    // Network
    'net.title': 'Bản Đồ Mạng',
    'net.subtitle': 'Hiển thị trạng thái các nút mạng đang hoạt động',
    'net.search': 'Tìm kiếm Node...',
    'net.status.all': 'Tất cả trạng thái',
    'net.status.normal': 'Bình thường',
    'net.status.congested': 'Nghẽn mạng',
    'net.status.down': 'Mất kết nối',
    'net.bandwidth': 'Băng thông',
    'net.latency': 'Độ trễ',
    'net.packetloss': 'Mất gói',

    // Tickets
    'ticket.title': 'Quản Lý Sự Cố',
    'ticket.subtitle': 'Theo dõi và điều phối các yêu cầu xử lý từ NOC',
    'ticket.new': 'Tạo Yêu Cầu Mới',
    'ticket.search': 'Tìm kiếm mã yêu cầu hoặc khách hàng...',
    'ticket.status.all': 'Tất cả trạng thái',
    'ticket.status.open': 'Đang chờ (Open)',
    'ticket.status.inprogress': 'Đang xử lý (In Progress)',
    'ticket.status.resolved': 'Đã hoàn thành (Resolved)',
    'ticket.table.code': 'Mã Phiếu',
    'ticket.table.customer': 'Khách Hàng',
    'ticket.table.issue': 'Loại Sự Cố',
    'ticket.table.severity': 'Mức Độ',
    'ticket.table.severity': 'Mức Độ',
    'ticket.table.status': 'Trạng Thái',
    
    // Users
    'user.title': 'Quản Lý Nhân Sự',
    'user.subtitle': 'Quản lý tài khoản nhân viên và phân quyền',
    'user.new': 'Tạo Tài Khoản Mới',
    'user.table.name': 'Họ & Tên',
    'user.table.email': 'Email',
    'user.table.role': 'Vai Trò',
    'user.table.status': 'Trạng Thái',
    'user.table.action': 'Hành Động',
    'user.status.active': 'Hoạt Động',
    'user.status.locked': 'Đã Khóa',
    'user.action.lock': 'Khóa',
    'user.action.unlock': 'Mở Khóa',
    'user.form.title': 'Tạo tài khoản mới',
    'user.form.name': 'Họ tên',
    'user.form.email': 'Email',
    'user.form.password': 'Mật khẩu',
    'user.form.role': 'Vai trò',
    'user.form.department': 'Phòng ban',
    'user.form.code': 'Mã nhân viên',
    'user.form.submit': 'Tạo tài khoản',
    'user.form.cancel': 'Hủy',
    'user.msg.locked': 'Đã khóa thành công',
    'user.msg.unlocked': 'Đã mở khóa thành công'
  },
  en: {
    // Sidebar
    'nav.dashboard': 'Dashboard',
    'nav.network': 'Network Map',
    'nav.tickets': 'Tickets',
    'nav.users': 'User Management',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    'sidebar.title': 'MINH TU',
    
    // Settings
    'settings.title': 'System Settings',
    'settings.subtitle': 'Customize notifications, interface, and manage monitoring data.',
    'settings.ui_lang': 'Interface & Language',
    'settings.theme': 'Interface Theme',
    'settings.theme_desc': 'Switch between light and dark mode.',
    'settings.theme_light': 'Enable Light Mode',
    'settings.theme_dark': 'Enable Dark Mode',
    'settings.lang': 'Display Language',
    'settings.lang_desc': 'Primary display language on the NOC dashboard.',
    'settings.notif': 'Notification & Alerts Settings',
    'settings.notif_system': 'System Alerts (SMS/Email)',
    'settings.notif_system_desc': 'Send email/SMS immediately on High/Critical incidents.',
    'settings.notif_sec': 'Security Alerts',
    'settings.notif_sec_desc': 'In-app notification upon abnormal traffic or DDoS detection.',
    'settings.resources': 'Resources & Downloads',
    'settings.resources_desc': 'Download NOC operations handbook and troubleshooting guides.',
    'settings.export_desc': 'Export incident logs and access history for end-of-period reporting.',
    'settings.export_btn': 'Export NOC Data (JSON)',

    // Header
    'header.greeting': 'Hi,',

    // Dashboard
    'dash.title': 'Network Overview',
    'dash.subtitle': 'Live monitoring of infrastructure status and metrics',
    'dash.total_nodes': 'Total Devices',
    'dash.alerts': 'Alerts (24h)',
    'dash.tickets': 'Open Tickets',
    'dash.uptime': 'Uptime',
    'dash.recent_alerts': 'Recent Alerts',
    'dash.performance': 'Performance & Bandwidth',

    // Network
    'net.title': 'Network Map',
    'net.subtitle': 'Displays the status of active network nodes',
    'net.search': 'Search Node...',
    'net.status.all': 'All Statuses',
    'net.status.normal': 'Normal',
    'net.status.congested': 'Congested',
    'net.status.down': 'Down',
    'net.bandwidth': 'Bandwidth',
    'net.latency': 'Latency',
    'net.packetloss': 'Packet Loss',

    // Tickets
    'ticket.title': 'Incident Management',
    'ticket.subtitle': 'Track and coordinate requests from NOC',
    'ticket.new': 'Create New Request',
    'ticket.search': 'Search ticket code or customer...',
    'ticket.status.all': 'All Statuses',
    'ticket.status.open': 'Open',
    'ticket.status.inprogress': 'In Progress',
    'ticket.status.resolved': 'Resolved',
    'ticket.table.code': 'Ticket Code',
    'ticket.table.customer': 'Customer',
    'ticket.table.issue': 'Issue Type',
    'ticket.table.severity': 'Severity',
    'ticket.table.status': 'Status',
    
    // Users
    'user.title': 'User Management',
    'user.subtitle': 'Manage employee accounts and permissions',
    'user.new': 'Create New Account',
    'user.table.name': 'Full Name',
    'user.table.email': 'Email',
    'user.table.role': 'Role',
    'user.table.status': 'Status',
    'user.table.action': 'Action',
    'user.status.active': 'Active',
    'user.status.locked': 'Locked',
    'user.action.lock': 'Lock',
    'user.action.unlock': 'Unlock',
    'user.form.title': 'Create new account',
    'user.form.name': 'Full Name',
    'user.form.email': 'Email Address',
    'user.form.password': 'Password',
    'user.form.role': 'Role',
    'user.form.department': 'Department',
    'user.form.code': 'Employee Code',
    'user.form.submit': 'Create Account',
    'user.form.cancel': 'Cancel',
    'user.msg.locked': 'Account locked successfully',
    'user.msg.unlocked': 'Account unlocked successfully'
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('noc_language') || 'vi';
  });

  useEffect(() => {
    localStorage.setItem('noc_language', language);
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
