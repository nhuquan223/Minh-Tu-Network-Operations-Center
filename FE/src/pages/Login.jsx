import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Shield, Network } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result && !result.success) {
      setError(result.message);
    }
  };

  return (
    <div className="login-container">
      {/* Left Side - Branding */}
      <div className="login-branding">
        <div className="login-overlay"></div>
        <div className="login-brand-content">
          <div className="login-logo-container">
            <svg width="84" height="84" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 12 L82.9 31 L82.9 69 L50 88 L17.1 69 L17.1 31 Z" stroke="#0f4c81" strokeWidth="7" strokeLinejoin="round" />
              <line x1="32" y1="50" x2="68" y2="50" stroke="#0f4c81" strokeWidth="7" strokeLinecap="round" />
              <line x1="50" y1="32" x2="50" y2="68" stroke="#0f4c81" strokeWidth="7" strokeLinecap="round" />
              <circle cx="50" cy="50" r="12" fill="#f4623a" />
            </svg>
          </div>
          <h1 className="login-title">Minh Tú Telecom NOC</h1>
          <p className="login-subtitle">
            Secure access portal for the Network Operations Center.<br/>
            Authorized personnel only.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="login-form-container">
        <div className="login-form-wrapper">
          <div className="login-header">
            <h2>Sign In</h2>
            <p>Enter your credentials to access the secure network.</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && <div style={{color: 'red', fontSize: '0.85rem', marginBottom: '10px'}}>{error}</div>}
            <div className="form-group-login">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input 
                  type="email" 
                  placeholder="operator@minhtutelecom.vn" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group-login">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-actions">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember Me</span>
              </label>
              <a href="#" className="forgot-password">Forgot password?</a>
            </div>

            <button type="submit" className="btn-login">
              Sign In
            </button>
          </form>

          <div className="login-footer">
            <Shield size={14} />
            <span>256-bit Secure Connection</span>
          </div>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          height: 100vh;
          width: 100vw;
          background-color: #ffffff;
        }

        /* Left Branding Area */
        .login-branding {
          flex: 1;
          position: relative;
          background-image: url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1920&auto=format&fit=crop');
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          text-align: center;
          padding: 40px;
        }

        .login-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(220, 230, 240, 0.75);
          backdrop-filter: blur(2px);
        }

        .login-brand-content {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .login-logo-container {
          background: white;
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
          margin-bottom: 24px;
        }

        .login-title {
          font-family: var(--font-heading, 'Inter', sans-serif);
          font-size: 2.25rem;
          font-weight: 800;
          color: #0f4c81;
          margin-bottom: 12px;
        }

        .login-subtitle {
          font-size: 0.95rem;
          color: #334155;
          line-height: 1.6;
          max-width: 350px;
          font-weight: 500;
        }

        /* Right Form Area */
        .login-form-container {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #ffffff;
          padding: 40px;
        }

        .login-form-wrapper {
          width: 100%;
          max-width: 420px;
        }

        .login-header {
          margin-bottom: 32px;
        }

        .login-header h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 8px;
        }

        .login-header p {
          color: #64748b;
          font-size: 0.9rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-group-login {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group-login label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #334155;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          color: #94a3b8;
        }

        .input-with-icon input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.2s;
          background: #f8fafc;
        }

        .input-with-icon input:focus {
          border-color: #0f4c81;
          box-shadow: 0 0 0 2px rgba(15, 76, 129, 0.1);
          background: #ffffff;
        }

        .password-toggle {
          position: absolute;
          right: 14px;
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
        }

        .password-toggle:hover {
          color: #475569;
        }

        .form-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: -5px;
          margin-bottom: 10px;
        }

        .remember-me {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: #475569;
          cursor: pointer;
        }

        .forgot-password {
          font-size: 0.85rem;
          color: #0f4c81;
          text-decoration: none;
          font-weight: 500;
        }

        .forgot-password:hover {
          text-decoration: underline;
        }

        .btn-login {
          background-color: #0f4c81;
          color: white;
          border: none;
          padding: 14px;
          border-radius: 4px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .btn-login:hover {
          background-color: #0a355c;
        }

        .login-footer {
          margin-top: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #64748b;
          font-size: 0.8rem;
        }

        @media (max-width: 900px) {
          .login-branding {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
