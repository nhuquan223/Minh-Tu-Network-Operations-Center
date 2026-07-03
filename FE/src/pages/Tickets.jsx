import { useState } from 'react';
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
  const [tickets, setTickets] = useState([
    { id: 1, type: 'Network', title: 'Mất kết nối khu vực Quận 1', date: '03/07/2026', priority: 'High', status: 'Pending', desc: 'Node C1-Q1 không phản hồi ping từ 08:00 AM. Cần cử kỹ thuật viên kiểm tra hạ tầng vật lý.' },
    { id: 2, type: 'Hardware', title: 'Thay thế Router Core R2', date: '02/07/2026', priority: 'Medium', status: 'Approved', desc: 'Router R2 có dấu hiệu quá nhiệt, CPU thường xuyên ở mức 95%. Lên lịch thay thế vào bảo trì đêm.' },
    { id: 3, type: 'Service', title: 'Khách hàng VIP báo chập chờn', date: '01/07/2026', priority: 'High', status: 'Approved', desc: 'Công ty ABC báo đường truyền leased-line lúc có lúc không. Đã reset port và đang theo dõi.' },
    { id: 4, type: 'Software', title: 'Cập nhật Firmware OLT', date: '30/06/2026', priority: 'Low', status: 'Approved', desc: 'Thực hiện nâng cấp firmware cho toàn bộ thiết bị OLT khu vực Nam để vá lỗi bảo mật.' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Form State
  const [formData, setFormData] = useState({
    type: 'Network',
    title: '',
    priority: 'Medium',
    desc: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.desc) {
      alert('Vui lòng điền đầy đủ tiêu đề và nội dung sự cố.');
      return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString('vi-VN');

    const newTicket = {
      id: Date.now(),
      type: formData.type,
      title: formData.title,
      date: formattedDate,
      priority: formData.priority,
      status: 'Pending',
      desc: formData.desc,
    };

    setTickets([newTicket, ...tickets]);
    setIsModalOpen(false);
    
    // Reset form
    setFormData({
      type: 'Network',
      title: '',
      priority: 'Medium',
      desc: '',
    });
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
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          ticket.desc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
                      {ticket.type}
                    </div>
                  </td>
                  <td>
                    <h4 style={{ fontWeight: 600, fontSize: '0.975rem', marginBottom: '4px' }}>{ticket.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxLine: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {ticket.desc}
                    </p>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} />
                      {ticket.date}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', fontWeight: 600 }}>
                      <AlertCircle size={14} style={{ color: getPriorityColor(ticket.priority) }} />
                      <span style={{ color: getPriorityColor(ticket.priority) }}>{ticket.priority}</span>
                    </div>
                  </td>
                  <td>{getStatusBadge(ticket.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => alert(`CHI TIẾT YÊU CẦU HỖ TRỢ:\n\nTiêu đề: ${ticket.title}\nMức độ ưu tiên: ${ticket.priority}\nChi tiết sự cố: ${ticket.desc}`)}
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
