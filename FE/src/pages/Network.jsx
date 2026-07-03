import { useState } from 'react';
import { 
  Activity, 
  Server, 
  Wifi, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';

export default function Network() {
  const [nodes, setNodes] = useState([
    { id: 'N1', name: 'Core Router Quận 1', type: 'Router', status: 'Online', uptime: '99.9%', latency: '2ms', load: '45%' },
    { id: 'N2', name: 'OLT Trung Tâm', type: 'Switch', status: 'Online', uptime: '99.9%', latency: '5ms', load: '68%' },
    { id: 'N3', name: 'Node Phân Phối Nam', type: 'Gateway', status: 'Warning', uptime: '98.5%', latency: '150ms', load: '92%' },
    { id: 'N4', name: 'Edge Router Khu Công Nghệ', type: 'Router', status: 'Offline', uptime: '85.2%', latency: 'N/A', load: '0%' },
    { id: 'N5', name: 'Load Balancer Chính', type: 'Server', status: 'Online', uptime: '99.99%', latency: '1ms', load: '30%' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const getStatusColor = (status) => {
    switch(status) {
      case 'Online': return 'var(--success)';
      case 'Warning': return 'var(--warning)';
      case 'Offline': return 'var(--error)';
      default: return 'var(--text-secondary)';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Online': return <CheckCircle size={16} />;
      case 'Warning': return <AlertTriangle size={16} />;
      case 'Offline': return <AlertTriangle size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const filteredNodes = nodes.filter(n => n.name.toLowerCase().includes(searchTerm.toLowerCase()) || n.type.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }} className="flex-responsive-header">
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Giám Sát Hạ Tầng Mạng</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Theo dõi trạng thái thời gian thực của các node mạng và thiết bị.</p>
        </div>
        <button className="btn btn-secondary">
          <RefreshCw size={18} />
          <span>Làm mới dữ liệu</span>
        </button>
      </div>

      {/* Network Stats Summary */}
      <div className="metrics-grid">
        <div className="card metric-card" style={{ marginBottom: 0 }}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--success)', backgroundColor: 'var(--success-soft)' }}>
            <Server size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Node Đang Hoạt Động</span>
            <span className="metric-value">1,245</span>
          </div>
        </div>
        <div className="card metric-card" style={{ marginBottom: 0 }}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--warning)', backgroundColor: 'var(--warning-soft)' }}>
            <Activity size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Đang Bị Nghẽn Cổ Chai</span>
            <span className="metric-value">12</span>
          </div>
        </div>
        <div className="card metric-card" style={{ marginBottom: 0 }}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--error)', backgroundColor: 'var(--error-soft)' }}>
            <Wifi size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Mất Kết Nối (Offline)</span>
            <span className="metric-value">3</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', marginTop: '24px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Danh Sách Node Mạng</h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  placeholder="Tìm kiếm node..." 
                  className="form-control"
                  style={{ paddingLeft: '35px', padding: '8px 12px 8px 35px', fontSize: '0.85rem' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-tertiary)' }} />
              </div>
              <button className="btn btn-outline" style={{ padding: '8px 12px' }}>
                <Filter size={16} /> Lọc
              </button>
            </div>
          </div>
          
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Node ID</th>
                  <th>Tên Thiết Bị</th>
                  <th>Phân Loại</th>
                  <th style={{ textAlign: 'center' }}>Tải (Load)</th>
                  <th style={{ textAlign: 'center' }}>Độ Trễ</th>
                  <th>Trạng Thái</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredNodes.map((node) => (
                  <tr key={node.id}>
                    <td><strong style={{ fontWeight: 600 }}>{node.id}</strong></td>
                    <td style={{ fontWeight: 500 }}>{node.name}</td>
                    <td>{node.type}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ width: '100%', backgroundColor: 'var(--bg-primary)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          height: '100%', 
                          width: node.load, 
                          backgroundColor: parseInt(node.load) > 85 ? 'var(--error)' : 'var(--accent-color)'
                        }}></div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{node.load}</span>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: node.latency === 'N/A' ? 'var(--text-secondary)' : (parseInt(node.latency) > 100 ? 'var(--error)' : 'var(--text-primary)') }}>
                      {node.latency}
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 600, color: getStatusColor(node.status) }}>
                        {getStatusIcon(node.status)}
                        {node.status}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>Ping Test</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <style>{`
        @media (max-width: 768px) {
          .flex-responsive-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 15px;
          }
        }
      `}</style>
    </div>
  );
}
