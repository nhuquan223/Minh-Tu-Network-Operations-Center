import { useAuth } from '../context/AuthContext';
import { 
  Activity, 
  Ticket, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();

  const metrics = [
    { 
      label: 'Băng thông hệ thống', 
      value: '420 Gbps', 
      icon: <Activity size={22} />, 
      color: 'var(--accent-color)' 
    },
    { 
      label: 'Sự cố đang xử lý', 
      value: '5 Tickets', 
      icon: <Ticket size={22} />, 
      color: 'var(--info)' 
    },
    { 
      label: 'Hệ thống trực tuyến', 
      value: '99.9%', 
      icon: <CheckCircle2 size={22} />, 
      color: 'var(--success)' 
    },
    { 
      label: 'Cảnh báo mức cao', 
      value: '2 Alerts', 
      icon: <AlertTriangle size={22} />, 
      color: 'var(--error)' 
    },
  ];

  const recentTickets = [
    { id: 1, type: 'Network', title: 'Mất kết nối khu vực Quận 1', date: '03/07/2026', status: 'Pending', severity: 'High' },
    { id: 2, type: 'Hardware', title: 'Thay thế Router Core R2', date: '02/07/2026', status: 'Approved', severity: 'Medium' },
    { id: 3, type: 'Service', title: 'Khách hàng VIP báo chập chờn', date: '01/07/2026', status: 'Approved', severity: 'Low' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span className="badge badge-success">Đã duyệt</span>;
      case 'Pending':
        return <span className="badge badge-warning">Đang chờ</span>;
      case 'Rejected':
        return <span className="badge badge-danger">Từ chối</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  // simulated monthly activity data
  const activityData = [
    { label: 'T4 - T1', val: 35 },
    { label: 'T4 - T2', val: 50 },
    { label: 'T4 - T3', val: 75 },
    { label: 'T4 - T4', val: 95 },
    { label: 'T5 - T1', val: 40 },
    { label: 'T5 - T2', val: 65 },
    { label: 'T5 - T3', val: 80 },
    { label: 'T5 - T4', val: 100 },
  ];

  return (
    <div className="page-container animate-fade-in">
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Xin chào, {user?.name || 'Kỹ thuật viên'}! 👋</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Chào mừng bạn đến với bảng điều khiển NOC Minh Tú Telecom.</p>
        </div>
        <Link to="/tickets" className="btn btn-primary">
          <Plus size={18} />
          <span>Tạo Yêu Cầu Mới</span>
        </Link>
      </div>

      {/* Metrics Cards Grid */}
      <div className="metrics-grid">
        {metrics.map((metric, index) => (
          <div className="card metric-card" key={index}>
            <div className="metric-icon-wrapper" style={{ color: metric.color, backgroundColor: `${metric.color}15` }}>
              {metric.icon}
            </div>
            <div className="metric-info">
              <span className="metric-label">{metric.label}</span>
              <span className="metric-value">{metric.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Grid for charts & lists */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px', flexWrap: 'wrap' }} className="grid-responsive">
        {/* Chart Card */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Lưu Lượng Băng Thông (%)</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Cập nhật: Real-time</span>
          </div>
          <div className="chart-sim-container">
            {activityData.map((data, idx) => (
              <div className="chart-bar-wrapper" key={idx}>
                <div 
                  className="chart-bar" 
                  style={{ height: `${data.val}%` }}
                  title={`${data.val}%`}
                ></div>
                <span className="chart-label">{data.label}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', background: 'var(--accent-gradient)', borderRadius: '3px' }}></span>
              <span style={{ color: 'var(--text-secondary)' }}>Tải lượng Network</span>
            </div>
          </div>
        </div>

        {/* Info card / Announcement */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <h3 className="card-title">Trưởng Ca Trực NOC</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '15px 0' }}>
              <img 
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=256&auto=format&fit=crop" 
                alt="Manager avatar" 
                style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
              />
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>Nguyễn Văn Minh Tú</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Giám đốc kỹ thuật (CTO)</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--accent-color)' }}>tu.nv@minhtutelecom.vn</p>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px', marginTop: '10px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px' }}>Thông báo toàn hệ thống:</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
              "Hệ thống Core Network chuẩn bị bảo trì định kỳ lúc 02:00 AM đêm nay. Các ca trực chú ý theo dõi các node mạng C1 và C2."
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity Table Card */}
      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header" style={{ borderBottom: 'none', marginBottom: '10px' }}>
          <h3 className="card-title">Yêu Cầu Hỗ Trợ Gần Đây</h3>
          <Link to="/tickets" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem' }}>
            Xem tất cả <ArrowRight size={16} />
          </Link>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Phân loại</th>
                <th>Vấn đề / Sự cố</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {recentTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td><strong style={{ fontWeight: 600 }}>{ticket.type}</strong></td>
                  <td>{ticket.title}</td>
                  <td>{ticket.date}</td>
                  <td>{getStatusBadge(ticket.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link to="/tickets" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* CSS adjustments for mobile styling */}
      <style>{`
        @media (max-width: 1024px) {
          .grid-responsive {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
