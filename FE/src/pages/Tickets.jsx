import { useState, useEffect } from 'react';
import apiClient from '../api/axios';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Calendar, 
  AlertCircle, 
  BookOpen, 
  X, 
  CheckCircle,
  FileCheck2
} from 'lucide-react';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch Tickets on Mount
  const fetchTickets = async () => {
    try {
      const res = await apiClient.get('/tickets');
      if (res.data.success) {
        setTickets(res.data.tickets);
      }
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    type: 'Network',
    title: '',
    customerName: '',
    priority: 'Medium',
    desc: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.desc || !formData.customerName) {
      alert('Vui lòng điền đầy đủ tên khách hàng, tiêu đề và nội dung sự cố.');
      return;
    }

    try {
      const res = await apiClient.post('/tickets', {
        customerName: formData.customerName,
        issueType: formData.type,
        severity: formData.priority,
        description: `[${formData.title}] - ${formData.desc}`
      });

      if (res.data.success) {
        fetchTickets(); // Refresh list
        setIsModalOpen(false);
        setFormData({
          type: 'Network',
          title: '',
          customerName: '',
          priority: 'Medium',
          desc: '',
        });
      }
    } catch (error) {
      console.error('Failed to create ticket', error);
      alert('Lỗi khi tạo ticket: ' + (error.response?.data?.message || error.message));
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span className="badge badge-success">Đã xử lý</span>;
      case 'Pending':
        return <span className="badge badge-warning">Đang chờ xử lý</span>;
      case 'Rejected':
        return <span className="badge badge-danger">Đã hủy bỏ</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'var(--error)';
      case 'Medium': return 'var(--warning)';
      case 'Low': return 'var(--info)';
      default: return 'var(--text-secondary)';
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.description?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          ticket.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          ticket.ticketCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div style={{padding: '2rem'}}>Đang tải dữ liệu...</div>;
  }

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }} className="flex-responsive-header">
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Danh Sách Yêu Cầu Hỗ Trợ</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Quản lý các sự cố, yêu cầu kỹ thuật từ khách hàng hoặc hệ thống.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          <span>Tạo Yêu Cầu Mới</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }} className="flex-responsive-filters">
          <div style={{ position: 'relative', flex: 1 }}>
            <input 
              type="text" 
              placeholder="Tìm kiếm sự cố, thiết bị, nội dung..." 
              className="form-control"
              style={{ width: '100%', paddingLeft: '40px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-tertiary)' }} />
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <SlidersHorizontal size={18} style={{ color: 'var(--text-secondary)' }} />
            <select 
              className="form-control" 
              style={{ minWidth: '150px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">Tất cả trạng thái</option>
              <option value="Approved">Đã xử lý</option>
              <option value="Pending">Đang chờ</option>
              <option value="Rejected">Đã hủy bỏ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tickets Table / List */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Phân loại</th>
              <th>Vấn đề / Sự cố</th>
              <th>Thời gian tạo</th>
              <th style={{ textAlign: 'center' }}>Mức độ</th>
              <th>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredTickets.length > 0 ? (
              filteredTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td style={{ width: '100px', verticalAlign: 'top' }}>
                    <div style={{ 
                      background: 'var(--accent-soft)', 
                      color: 'var(--accent-color)', 
                      padding: '8px 12px', 
                      borderRadius: 'var(--radius-md)', 
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: '0.9rem'
                    }}>
                      {ticket.issueType}
                    </div>
                  </td>
                  <td>
                    <h4 style={{ fontWeight: 600, fontSize: '0.975rem', marginBottom: '4px' }}>{ticket.customerName} - {ticket.ticketCode}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxLine: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {ticket.description}
                    </p>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} />
                      {new Date(ticket.createdAt).toLocaleDateString('vi-VN')}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 600 }}>
                      <AlertCircle size={14} style={{ color: getPriorityColor(ticket.severity) }} />
                      <span style={{ color: getPriorityColor(ticket.severity) }}>{ticket.severity}</span>
                    </div>
                  </td>
                  <td>{getStatusBadge(ticket.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => alert(`CHI TIẾT YÊU CẦU HỖ TRỢ:\n\nMã: ${ticket.ticketCode}\nKhách hàng: ${ticket.customerName}\nMức độ ưu tiên: ${ticket.severity}\nChi tiết sự cố: ${ticket.description}`)}
                    >
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>
                  Không tìm thấy yêu cầu nào phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modern sliding Modal overlay */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCheck2 size={24} style={{ color: 'var(--accent-color)' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Tạo Yêu Cầu Hỗ Trợ Mới</h3>
              </div>
              <button className="icon-btn" onClick={() => setIsModalOpen(false)} style={{ border: 'none' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Phân loại sự cố</label>
                  <select 
                    className="form-control" 
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                  >
                    <option value="Network">Network (Mạng lưới)</option>
                    <option value="Hardware">Hardware (Phần cứng)</option>
                    <option value="Software">Software (Phần mềm)</option>
                    <option value="Service">Service (Dịch vụ KH)</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Tên Khách Hàng / Node Mạng</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="VD: Cty ABC, Node Q1..." 
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mức độ ưu tiên</label>
                  <select 
                    className="form-control" 
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option value="Low">Thấp (Low)</option>
                    <option value="Medium">Trung bình (Medium)</option>
                    <option value="High">Cao (High)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tiêu đề sự cố</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Ví dụ: Mất kết nối OLT, Lỗi Router..." 
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mô tả chi tiết và log hệ thống (nếu có)</label>
                <textarea 
                  className="form-control" 
                  placeholder="Mô tả cụ thể sự kiện, mã thiết bị, và các biện pháp đã thử..."
                  rows="5"
                  style={{ resize: 'vertical' }}
                  name="desc"
                  value={formData.desc}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Hủy bỏ
                </button>
                <button type="submit" className="btn btn-primary">
                  Tạo yêu cầu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSS styling embedded locally for modal component */}
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(8px);
          z-index: 200;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-content {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          width: 100%;
          max-width: 650px;
          padding: 30px;
          position: relative;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-up {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @media (max-width: 768px) {
          .flex-responsive-header {
            flex-direction: column;
            align-items: flex-start !important;
            gap: 15px;
          }
          .flex-responsive-header button {
            width: 100%;
          }
          .flex-responsive-filters {
            flex-direction: column;
            align-items: stretch !important;
          }
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
