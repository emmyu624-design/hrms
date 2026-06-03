import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { KeyRound, User, Lock, AlertCircle, HelpCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHelper, setShowHelper] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authService.login(username, password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-root">
      <div className="login-background-glow"></div>
      
      <div className="login-card-container">
        <div className="login-header">
          <div className="login-logo">
            <KeyRound size={28} />
          </div>
          <h1>National HRMS</h1>
          <p>Sign in to access your administrative dashboard</p>
        </div>

        {error && (
          <div className="login-error-alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group relative">
            <label className="form-label">Username</label>
            <div className="input-with-icon">
              <User className="input-icon" size={16} />
              <input
                type="text"
                className="form-control"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group relative">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" size={16} />
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-100" 
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

      </div>

      <style>{`
        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--bg-primary);
          position: relative;
          overflow: hidden;
          padding: 20px;
        }

        .login-background-glow {
          position: absolute;
          width: 600px;
          height: 600px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, rgba(99, 102, 241, 0) 70%);
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 0;
          pointer-events: none;
        }

        .login-card-container {
          background: var(--card-bg);
          border: 1px solid var(--card-border);
          box-shadow: var(--shadow-lg);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-radius: var(--radius-lg);
          padding: 40px;
          width: 100%;
          max-width: 440px;
          z-index: 10;
          animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .login-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .login-logo {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-md);
          background: linear-gradient(135deg, var(--color-brand), #9066f1);
          color: white;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          box-shadow: 0 8px 20px var(--color-brand-glow);
        }

        .login-header h1 {
          font-family: var(--font-family);
          font-size: 24px;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .login-header p {
          font-family: var(--font-family);
          font-size: 13px;
          color: var(--text-secondary);
        }

        .login-error-alert {
          background: var(--color-danger-bg);
          border: 1px solid var(--color-danger-border);
          color: var(--color-danger);
          padding: 12px;
          border-radius: var(--radius-sm);
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          font-family: var(--font-family);
          font-weight: 500;
        }

        .input-with-icon {
          position: relative;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          pointer-events: none;
        }

        .input-with-icon .form-control {
          padding-left: 46px;
        }

        .w-100 {
          width: 100%;
          padding: 14px;
          font-size: 15px;
        }

        .login-seed-helper {
          margin-top: 30px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px dashed var(--card-border);
          border-radius: var(--radius-sm);
          padding: 16px;
          font-family: var(--font-family);
        }

        .helper-header {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 12px;
          position: relative;
        }

        .close-helper-btn {
          position: absolute;
          right: 0;
          top: -2px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 16px;
          cursor: pointer;
        }
        .close-helper-btn:hover {
          color: var(--text-primary);
        }

        .helper-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          margin-bottom: 8px;
        }
        .helper-row:last-child {
          margin-bottom: 0;
        }

        .role-tag {
          font-weight: 700;
          font-size: 11px;
        }
        .role-tag.admin {
          color: var(--color-brand);
        }
        .role-tag.hr {
          color: var(--color-success);
        }

        .helper-row code {
          background: var(--bg-primary);
          padding: 3px 8px;
          border-radius: 4px;
          color: var(--text-primary);
          cursor: pointer;
          border: 1px solid var(--card-border);
          transition: var(--transition);
        }
        .helper-row code:hover {
          border-color: var(--color-brand);
          color: var(--color-brand);
        }
      `}</style>
    </div>
  );
};

export default Login;
