import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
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
  const { language, setLanguage, t } = useLanguage();
  
  // local toggle state
  const [notifyApprove, setNotifyApprove] = useState(true);
  const [notifyFeedback, setNotifyFeedback] = useState(true);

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
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{t('settings.title')}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t('settings.subtitle')}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '24px' }} className="grid-responsive">
        {/* Left Side: System toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Interface Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">{t('settings.ui_lang')}</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Theme option */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                    <span>{t('settings.theme')}</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {t('settings.theme_desc')}
                  </p>
                </div>
                <button className="btn btn-secondary" onClick={toggleTheme} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  {theme === 'light' ? t('settings.theme_dark') : t('settings.theme_light')}
                </button>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

              {/* Language option */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Globe size={18} />
                    <span>{t('settings.lang')}</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {t('settings.lang_desc')}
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
              <h3 className="card-title">{t('settings.notif')}</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Approval notification */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Bell size={18} />
                    <span>{t('settings.notif_system')}</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {t('settings.notif_system_desc')}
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
                    <span>{t('settings.notif_sec')}</span>
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {t('settings.notif_sec_desc')}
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
              <h3 className="card-title">{t('settings.resources')}</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {t('settings.resources_desc')}
              </p>
              
              <button className="btn btn-secondary" onClick={handleDownloadGuides} style={{ width: '100%', justifyContent: 'flex-start' }}>
                <Download size={16} />
                <span>So_tay_van_hanh_NOC.pdf</span>
              </button>

              <div style={{ borderTop: '1px solid var(--border-color)', margin: '10px 0' }}></div>
              
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {t('settings.export_desc')}
              </p>

              <button className="btn btn-outline" onClick={handleExportData} style={{ width: '100%', justifyContent: 'flex-start' }}>
                <FileJson size={16} />
                <span>{t('settings.export_btn')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
