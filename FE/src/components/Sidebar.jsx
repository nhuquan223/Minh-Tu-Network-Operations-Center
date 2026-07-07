import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  LayoutDashboard, 
  Ticket, 
  Activity, 
  Settings, 
  LogOut, 
  Network,
  Users
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const menuItems = [
    { name: t('nav.dashboard'), path: '/', icon: <LayoutDashboard size={20} /> },
    { name: t('nav.tickets'), path: '/tickets', icon: <Ticket size={20} /> },
    { name: t('nav.network'), path: '/network', icon: <Activity size={20} /> },
    ...(user?.role === 'Admin' ? [{ name: t('nav.users'), path: '/users', icon: <Users size={20} /> }] : []),
    { name: t('nav.settings'), path: '/settings', icon: <Settings size={20} /> },
  ];

  return (
    <aside className="sidebar">
      {/* Sidebar Logo */}
      <div className="sidebar-logo">
        <svg width="28" height="28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 12 L82.9 31 L82.9 69 L50 88 L17.1 69 L17.1 31 Z" stroke="#0f4c81" strokeWidth="7" strokeLinejoin="round" />
          <line x1="32" y1="50" x2="68" y2="50" stroke="#0f4c81" strokeWidth="7" strokeLinecap="round" />
          <line x1="50" y1="32" x2="50" y2="68" stroke="#0f4c81" strokeWidth="7" strokeLinecap="round" />
          <circle cx="50" cy="50" r="12" fill="#f4623a" />
        </svg>
        <span>MT Telecom</span>
      </div>

      {/* Navigation Menu */}
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li key={item.path}>
            <NavLink 
              to={item.path} 
              className={({ isActive }) => 
                isActive ? 'sidebar-link active' : 'sidebar-link'
              }
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      {/* User Footer Profile */}
      {user && (
        <div className="sidebar-footer">
          <img 
            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0f4c81&color=fff`} 
            alt="User Avatar" 
            className="sidebar-avatar" 
            onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0f4c81&color=fff` }}
          />
          <div className="sidebar-user-info">
            <h4 className="sidebar-username">{user.name}</h4>
            <span className="sidebar-userrole">{user.role}</span>
          </div>
          <button 
            onClick={logout} 
            className="icon-btn" 
            style={{ width: '32px', height: '32px', border: 'none' }}
            title="Đăng xuất"
          >
            <LogOut size={16} style={{ color: 'var(--error)' }} />
          </button>
        </div>
      )}
    </aside>
  );
}
