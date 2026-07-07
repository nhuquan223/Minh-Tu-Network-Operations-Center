import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();
  const [showNoti, setShowNoti] = useState(false);

  // Determine page title based on path
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard Tổng Quan';
      case '/reports':
        return 'Báo Cáo Thực Tập';
      case '/profile':
        return 'Thông Tin Cá Nhân';
      case '/settings':
        return 'Cấu Hình Hệ Thống';
      default:
        return 'Hệ Thống Quản Lý';
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        {getPageTitle()}
      </div>

      <div className="navbar-actions">
        {/* Search input mock */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }} className="search-container">
          <input 
            type="text" 
            placeholder="Tìm kiếm..." 
            className="form-control" 
            style={{ 
              paddingTop: '8px', 
              paddingBottom: '8px', 
              paddingLeft: '36px', 
              fontSize: '0.85rem',
              width: '200px'
            }}
          />
          <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-tertiary)' }} />
        </div>

        {/* Theme Toggle Button */}
        <button 
          className="icon-btn" 
          onClick={toggleTheme} 
          title={theme === 'light' ? 'Chuyển sang chế độ tối' : 'Chuyển sang chế độ sáng'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications Icon Button */}
        <div style={{ position: 'relative' }}>
          <button className="icon-btn" title="Thông báo" onClick={() => setShowNoti(!showNoti)}>
            <Bell size={18} />
            <span className="badge-dot"></span>
          </button>
          
          {showNoti && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '10px',
              width: '320px',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 100,
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out'
            }}>
              <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Thông báo</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-color)', cursor: 'pointer', fontWeight: 600 }}>Đánh dấu đã đọc</span>
              </div>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '12px', backgroundColor: 'var(--accent-soft)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-color)', marginTop: '6px', flexShrink: 0 }}></div>
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.4 }}>
                      Tài khoản <strong>staff2@minhtutelecom.com</strong> vừa được khởi tạo trên hệ thống.
                    </p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Vài phút trước</span>
                  </div>
                </div>
                <div style={{ padding: '16px', display: 'flex', gap: '12px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'transparent', marginTop: '6px', flexShrink: 0 }}></div>
                  <div>
                    <p style={{ margin: '0 0 4px 0', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      Hệ thống <strong>Core Router 1</strong> đã trở lại hoạt động bình thường.
                    </p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>2 giờ trước</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Small avatar divider */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>

        {/* Small Profile Quick view */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img 
              src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0f4c81&color=fff`} 
              alt="User avatar" 
              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0f4c81&color=fff` }}
            />
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }} className="hide-on-mobile">
              {user.name}
            </span>
          </div>
        )}
      </div>
    </nav>
  );
}
