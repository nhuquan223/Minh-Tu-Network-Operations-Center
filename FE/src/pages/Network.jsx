import { useState, useEffect } from 'react';
import apiClient from '../api/axios';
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
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ online: 0, warning: 0, offline: 0 });
  const [searchTerm, setSearchTerm] = useState('');

  const fetchNodes = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/network/nodes');
      if (res.data.success) {
        setNodes(res.data.nodes);
        
        let online = 0, warning = 0, offline = 0;
        res.data.nodes.forEach(n => {
          if (n.status === 'Normal') online++;
          else if (n.status === 'Congested') warning++;
          else if (n.status === 'Down') offline++;
        });
        setStats({ online, warning, offline });
      }
    } catch (err) {
      console.error('Failed to fetch nodes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Normal': return 'var(--success)';
      case 'Congested': return 'var(--warning)';
      case 'Down': return 'var(--error)';
      default: return 'var(--text-secondary)';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Normal': return <CheckCircle size={16} />;
      case 'Congested': return <AlertTriangle size={16} />;
      case 'Down': return <AlertTriangle size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const filteredNodes = nodes?.filter(n => n.name?.toLowerCase().includes(searchTerm.toLowerCase())) || [];

  if (loading && nodes.length === 0) {
    return <div style={{padding: '2rem'}}>Đang tải dữ liệu mạng lưới...</div>;
  }

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }} className="flex-responsive-header">
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Giám Sát Hạ Tầng Mạng</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Theo dõi trạng thái thời gian thực của các node mạng và thiết bị.</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchNodes}>
          <RefreshCw size={18} className={loading ? 'spinning' : ''} />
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
            <span className="metric-value">{stats.online}</span>
          </div>
        </div>
        <div className="card metric-card" style={{ marginBottom: 0 }}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--warning)', backgroundColor: 'var(--warning-soft)' }}>
            <Activity size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Đang Bị Nghẽn Cổ Chai</span>
            <span className="metric-value">{stats.warning}</span>
          </div>
        </div>
        <div className="card metric-card" style={{ marginBottom: 0 }}>
          <div className="metric-icon-wrapper" style={{ color: 'var(--error)', backgroundColor: 'var(--error-soft)' }}>
            <Wifi size={22} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Mất Kết Nối (Offline)</span>
            <span className="metric-value">{stats.offline}</span>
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
                {filteredNodes.map((node) => {
                  const loadPercent = Math.min((node.bandwidth / 1000) * 100, 100).toFixed(0);
                  const isOffline = node.status === 'Down';
                  return (
                  <tr key={node.id}>
                    <td><strong style={{ fontWeight: 600 }}>{node.id}</strong></td>
                    <td style={{ fontWeight: 500 }}>{node.name} ({node.location})</td>
                    <td>Node Mạng</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ width: '100%', backgroundColor: 'var(--bg-primary)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          height: '100%', 
                          width: `${isOffline ? 0 : loadPercent}%`, 
                          backgroundColor: parseInt(loadPercent) > 85 ? 'var(--error)' : 'var(--accent-color)'
                        }}></div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{isOffline ? '0%' : `${loadPercent}%`}</span>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 600, color: isOffline ? 'var(--text-secondary)' : (parseInt(node.latency) > 100 ? 'var(--error)' : 'var(--text-primary)') }}>
                      {isOffline ? 'N/A' : `${node.latency}ms`}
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
                  );
                })}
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
