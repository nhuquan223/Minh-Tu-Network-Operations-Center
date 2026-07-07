import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axios';
import { 
  Activity, 
  Ticket, 
  CheckCircle2, 
  CheckCircle,
  AlertTriangle, 
  ArrowRight,
  Plus,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    network: { avgBandwidth: 0, avgLatency: 0, avgPacketLoss: 0 },
    activeAlerts: 0,
    openTickets: 0,
    lists: { recentTransactions: [], recentTickets: [], recentAlerts: [] }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiClient.get('/dashboard/stats');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Lỗi khi tải dữ liệu Dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div style={{padding: '2rem'}}>Đang tải dữ liệu thời gian thực...</div>;
  }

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
        <div className="stat-card">
          <div className="stat-icon-wrapper blue">
            <Activity size={24} className="stat-icon" />
          </div>
          <div className="stat-details">
            <h3>Tổng doanh thu (tháng)</h3>
            <p className="stat-value">{stats.totalRevenue.toLocaleString()} VNĐ</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper green">
            <CheckCircle size={24} className="stat-icon" />
          </div>
          <div className="stat-details">
            <h3>Độ trễ trung bình mạng</h3>
            <p className="stat-value">{stats.network.avgLatency}ms</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper red">
            <AlertTriangle size={24} className="stat-icon" />
          </div>
          <div className="stat-details">
            <h3>Cảnh báo Active</h3>
            <p className="stat-value">{stats.activeAlerts}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper orange">
            <Clock size={24} className="stat-icon" />
          </div>
          <div className="stat-details">
            <h3>Tickets đang mở</h3>
            <p className="stat-value">{stats.openTickets}</p>
          </div>
        </div>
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
              {stats.lists.recentTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td><strong style={{ fontWeight: 600 }}>{ticket.issueType}</strong></td>
                  <td>{ticket.customerName}</td>
                  <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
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
