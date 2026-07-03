import { useTheme } from '../context/ThemeContext';
import { 
  Bell, 
  Moon, 
  Sun, 
  ShieldAlert, 
  Download, 
  FileJson, 
  Globe 
} from 'lucide-react';
import { useState } from 'react';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  
  // local toggle state
  const [notifyApprove, setNotifyApprove] = useState(true);
  const [notifyFeedback, setNotifyFeedback] = useState(true);
  const [language, setLanguage] = useState('vi');

  const handleDownloadGuides = () => {
    alert('Bắt đầu tải xuống tài liệu: Huong_dan_khac_phuc_su_co_NOC.pdf (giả lập)');
  };

  const handleExportData = () => {
    const data = {
      engineer: 'Nguyễn Văn Minh Tú',
      role: 'CTO',
      company: 'Minh Tú Telecom',
      exportDate: new Date().toISOString(),
      status: 'Active'
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', 'NOC_System_Logs.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="page-container animate-fade-in">
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Cấu Hình Hệ Thống</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Tùy chỉnh thông báo, giao diện và quản lý dữ liệu giám sát của bạn.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '24px' }} className="grid-responsive">
        {/* Left Side: System toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Interface Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Giao Diện & Ngôn Ngữ</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Theme option */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                    <span>Chế độ giao diện (Theme)</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Thay đổi giữa chế độ sáng (light) và tối (dark).
                  </p>
                </div>
                <button className="btn btn-secondary" onClick={toggleTheme} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  {theme === 'light' ? 'Bật chế độ Tối' : 'Bật chế độ Sáng'}
                </button>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

              {/* Language option */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Globe size={18} />
                    <span>Ngôn ngữ hiển thị</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Ngôn ngữ hiển thị chính trên bảng điều khiển NOC.
                  </p>
                </div>
                <select 
                  className="form-control" 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value)}
                  style={{ width: '140px', padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <option value="vi">Tiếng Việt (VI)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Cài Đặt Thông Báo & Cảnh Báo</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Approval notification */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Bell size={18} />
                    <span>Cảnh báo hệ thống (SMS/Email)</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Gửi email/SMS ngay khi có sự cố khẩn cấp mức High/Critical.
                  </p>
                </div>
                <input 
                  type="checkbox" 
                  checked={notifyApprove} 
                  onChange={(e) => setNotifyApprove(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-color)' }}
                />
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

              {/* Feedback notification */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={18} />
                    <span>Cảnh báo bảo mật hệ thống</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Thông báo ứng dụng khi phát hiện lưu lượng mạng bất thường hoặc DDoS.
                  </p>
                </div>
                <input 
                  type="checkbox" 
                  checked={notifyFeedback} 
                  onChange={(e) => setNotifyFeedback(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-color)' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Quick resources and data export */}
        <div>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Tài Nguyên & Tải Về</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Tải xuống sổ tay vận hành mạng NOC và các hướng dẫn xử lý sự cố.
              </p>
              
              <button className="btn btn-secondary" onClick={handleDownloadGuides} style={{ width: '100%', justifyContent: 'flex-start' }}>
                <Download size={16} />
                <span>So_tay_van_hanh_NOC.pdf</span>
              </button>

              <div style={{ borderTop: '1px solid var(--border-color)', margin: '10px 0' }}></div>
              
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Xuất log dữ liệu sự cố và lịch sử truy cập hệ thống để làm báo cáo cuối kỳ.
              </p>

              <button className="btn btn-outline" onClick={handleExportData} style={{ width: '100%', justifyContent: 'flex-start' }}>
                <FileJson size={16} />
                <span>Xuất dữ liệu NOC (JSON)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
