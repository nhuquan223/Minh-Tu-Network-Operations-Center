import { useState, useEffect } from 'react';
import apiClient from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  X,
  Lock,
  Unlock,
  Users as UsersIcon,
  UserPlus,
  BarChart2,
  Filter,
  Download,
  Edit,
  BadgeCheck
} from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const res = await apiClient.get('/users');
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Staff',
    department: '',
    code: '',
    phone: '',
    isActive: true
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setEditingUserId(null);
    setFormData({
      name: '', email: '', password: '', role: 'Staff', department: '', code: '', phone: '', isActive: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true);
    setEditingUserId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // Leave blank for edit, we don't edit password here
      role: user.role,
      department: user.department || '',
      code: user.code || '',
      phone: user.phone || '',
      isActive: user.isActive
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.role) {
      alert('Vui lòng điền đầy đủ tên, email và vai trò.');
      return;
    }

    try {
      if (isEditMode) {
        // Edit User
        const res = await apiClient.put(`/users/${editingUserId}`, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          department: formData.department,
          code: formData.code,
          phone: formData.phone,
          isActive: formData.isActive
        });
        if (res.data.success) {
          fetchUsers();
          setIsModalOpen(false);
        }
      } else {
        // Create User
        if (!formData.password) {
          alert('Vui lòng nhập mật khẩu cho tài khoản mới.');
          return;
        }
        const res = await apiClient.post('/users', formData);
        if (res.data.success) {
          fetchUsers();
          setIsModalOpen(false);
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Lỗi khi lưu tài khoản');
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    if (userId === currentUser.id) {
      alert('Bạn không thể khóa tài khoản của chính mình!');
      return;
    }

    if (!window.confirm(`Bạn có chắc muốn ${currentStatus ? 'khóa' : 'mở khóa'} tài khoản này?`)) {
      return;
    }

    try {
      const res = await apiClient.put(`/users/${userId}/toggle-status`);
      if (res.data.success) {
        fetchUsers();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };
  
  const cycleRoleFilter = () => {
    const roles = ['All', 'Admin', 'Manager', 'Staff'];
    const currentIndex = roles.indexOf(roleFilter);
    setRoleFilter(roles[(currentIndex + 1) % roles.length]);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(users, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NOC_Users_${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
           u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           u.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           u.phone?.toLowerCase().includes(searchTerm.toLowerCase());
           
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return <div style={{padding: '2rem'}}>Đang tải dữ liệu...</div>;
  }

  return (
    <div className="page-container animate-fade-in" style={{ maxWidth: '1200px' }}>
      
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>Quản lý Nhân sự</h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Cấu hình hệ thống</span>
            <span style={{ fontSize: '12px' }}>›</span>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Nhân sự & Vai trò</span>
          </div>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={openCreateModal}
          style={{ padding: '10px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, backgroundColor: '#0f4c81', color: 'white', border: 'none' }}
        >
          <UserPlus size={18} />
          <span>Tạo tài khoản mới</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <div className="stat-card" style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Tổng nhân viên</p>
            <h3 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1 }}>{users.length}</h3>
          </div>
          <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: '#e6f0fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f4c81' }}>
            <UsersIcon size={28} />
          </div>
        </div>

        <div className="stat-card" style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Trực NOC hiện tại</p>
            <h3 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1 }}>12</h3>
          </div>
          <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: '#fff0e6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f4623a' }}>
            <BarChart2 size={28} />
          </div>
        </div>

        <div className="stat-card" style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Tài khoản mới (30 ngày)</p>
            <h3 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, lineHeight: 1 }}>{users.filter(u => new Date(u.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}</h3>
          </div>
          <div style={{ width: '56px', height: '56px', borderRadius: '12px', backgroundColor: '#ffe6e6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e74c3c' }}>
            <BadgeCheck size={28} />
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        
        {/* Table Toolbar */}
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Danh sách thành viên</h3>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Tìm kiếm nhanh..." 
                style={{ padding: '8px 16px 8px 36px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', fontSize: '0.9rem', outline: 'none' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-tertiary)' }} />
            </div>

            <button onClick={cycleRoleFilter} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: roleFilter !== 'All' ? '#e6f0fa' : 'var(--bg-secondary)', color: roleFilter !== 'All' ? '#0f4c81' : 'var(--text-primary)', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 500, transition: '0.2s' }}>
              <Filter size={16} />
              <span>Bộ lọc{roleFilter !== 'All' ? `: ${roleFilter}` : ''}</span>
            </button>
            <button onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.9rem', cursor: 'pointer', fontWeight: 500, transition: '0.2s' }} className="hover-btn">
              <Download size={16} />
              <span>Xuất báo cáo</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>THÔNG TIN NHÂN SỰ</th>
                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>SỐ ĐIỆN THOẠI</th>
                <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>VAI TRÒ</th>
                <th style={{ padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TRẠNG THÁI</th>
                <th style={{ padding: '16px 24px', textAlign: 'right', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} className="table-row-hover">
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=f4623a&color=fff`} 
                          alt="avatar" 
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
                        />
                        <div>
                          <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', margin: '0 0 2px 0' }}>{u.name}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {u.phone || '0902 XXX 888'}
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        backgroundColor: u.role === 'Admin' ? '#e6f0fa' : u.role === 'Manager' ? '#f3e8ff' : '#f1f3f5',
                        color: u.role === 'Admin' ? '#0f4c81' : u.role === 'Manager' ? '#9333ea' : '#495057'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'center' }}>
                      {(() => {
                        let statusText = 'OFFLINE';
                        let statusBg = '#f1f3f5';
                        let statusColor = '#868e96';

                        if (!u.isActive) {
                          statusText = 'LOCKED';
                          statusBg = '#ffe3e3';
                          statusColor = '#fa5252';
                        } else if (u.lastActiveAt) {
                          const lastActive = new Date(u.lastActiveAt).getTime();
                          const now = new Date().getTime();
                          const diffMinutes = (now - lastActive) / (1000 * 60);
                          
                          if (diffMinutes <= 5) {
                            statusText = 'ONLINE';
                            statusBg = '#e6fcf5';
                            statusColor = '#12b886';
                          }
                        }

                        return (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            backgroundColor: statusBg,
                            color: statusColor
                          }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: statusColor }}></span>
                            {statusText}
                          </span>
                        );
                      })()}
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }}
                          onClick={() => toggleUserStatus(u.id, u.isActive)}
                          disabled={u.id === currentUser.id}
                          title={u.isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                          className="action-btn-hover"
                        >
                          {u.isActive ? <Lock size={18} /> : <Unlock size={18} />}
                        </button>
                        <button 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)' }} 
                          title="Chỉnh sửa"
                          className="action-btn-hover"
                          onClick={() => openEditModal(u)}
                        >
                          <Edit size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>
                    Không tìm thấy người dùng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-slide-up">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{isEditMode ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản mới'}</h3>
              <button className="icon-btn" onClick={() => setIsModalOpen(false)} style={{ border: 'none' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Họ tên</label>
                  <input type="text" className="form-control" name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" name="email" value={formData.email} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="form-grid">
                {!isEditMode && (
                  <div className="form-group">
                    <label className="form-label">Mật khẩu</label>
                    <input type="password" className="form-control" name="password" value={formData.password} onChange={handleInputChange} required minLength={6} />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Vai trò</label>
                  <select className="form-control" name="role" value={formData.role} onChange={handleInputChange}>
                    <option value="Staff">Staff</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                {isEditMode && (
                  <div className="form-group">
                    <label className="form-label">Số điện thoại</label>
                    <input type="text" className="form-control" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="VD: 0902 XXX 888" />
                  </div>
                )}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Mã nhân viên</label>
                  <input type="text" className="form-control" name="code" value={formData.code} onChange={handleInputChange} placeholder="VD: NV001" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phòng ban</label>
                  <input type="text" className="form-control" name="department" value={formData.department} onChange={handleInputChange} placeholder="VD: Kỹ thuật" />
                </div>
              </div>

              {isEditMode && editingUserId !== currentUser.id && (
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={formData.isActive} 
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <span style={{ fontWeight: 600, color: formData.isActive ? '#12b886' : '#868e96' }}>
                      {formData.isActive ? 'Tài khoản đang Hoạt động (ACTIVE)' : 'Tài khoản đang Bị Khóa (LOCKED)'}
                    </span>
                  </label>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '30px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: '#0f4c81', color: 'white' }}>
                  {isEditMode ? 'Cập nhật' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .table-row-hover:hover {
          background-color: var(--bg-primary) !important;
        }
        .action-btn-hover:hover {
          color: var(--accent-color) !important;
        }
        .hover-btn:hover {
          background-color: var(--bg-tertiary) !important;
        }
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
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
        }
        .modal-header {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--border-color);
        }
        .form-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
