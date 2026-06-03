import React, { useState, useEffect } from 'react';
import { Sun, Moon, LogOut, User, Bell } from 'lucide-react';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <header className="navbar-container">
      <div className="search-bar-wrapper">
        <span className="search-helper">HRMS Administration Panel</span>
      </div>

      <div className="nav-controls">
        <button 
          className="nav-btn theme-toggle" 
          onClick={toggleTheme}
          title={`Toggle to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="nav-btn notification-bell" title="Notifications">
          <Bell size={18} />
          <span className="bell-badge"></span>
        </div>

        <div className="user-profile-widget">
          <div className="user-avatar">
            <User size={16} />
          </div>
          <div className="user-details-text">
            <span className="user-name">{user?.username || 'Guest'}</span>
            <span className="user-role">{user?.role || 'Viewer'}</span>
          </div>
          <button 
            className="nav-btn logout-action-btn" 
            onClick={handleLogout}
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .navbar-container {
          height: 70px;
          background: var(--card-bg);
          border-bottom: 1px solid var(--card-border);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 30px;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .search-helper {
          font-family: var(--font-family);
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .nav-controls {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .nav-btn {
          width: 38px;
          height: 38px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--card-border);
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
          position: relative;
        }
        .nav-btn:hover {
          color: var(--text-primary);
          border-color: var(--color-brand);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.15);
        }

        .bell-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--color-danger);
          border: 2px solid var(--bg-secondary);
        }

        .user-profile-widget {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 4px 6px 4px 12px;
          background: var(--bg-tertiary);
          border: 1px solid var(--card-border);
          border-radius: var(--radius-sm);
        }

        .user-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--color-brand);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .user-details-text {
          display: flex;
          flex-direction: column;
          font-family: var(--font-family);
        }
        .user-name {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.2;
        }
        .user-role {
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.05em;
        }

        .logout-action-btn {
          border: none;
          background: transparent;
          width: 28px;
          height: 28px;
          color: var(--text-muted);
          margin-left: 6px;
        }
        .logout-action-btn:hover {
          color: var(--color-danger);
          background: rgba(239, 68, 68, 0.1);
          border-color: transparent;
        }
      `}</style>
    </header>
  );
};

export default Navbar;
