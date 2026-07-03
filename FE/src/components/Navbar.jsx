import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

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
        <button className="icon-btn" title="Thông báo">
          <Bell size={18} />
          <span className="badge-dot"></span>
        </button>

        {/* Small avatar divider */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }}></div>

        {/* Small Profile Quick view */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={user.avatar} alt="User avatar" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }} className="hide-on-mobile">
              {user.name}
            </span>
          </div>
        )}
      </div>
    </nav>
  );
}
