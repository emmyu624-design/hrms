import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Network, 
  UserSquare2, 
  BarChart3 
} from 'lucide-react';
import { authService } from '../services/authService';

const Sidebar = () => {
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Employees', path: '/employees', icon: <Users size={20} /> },
    { name: 'Departments', path: '/departments', icon: <Network size={20} /> },
    { name: 'Positions', path: '/positions', icon: <Briefcase size={20} /> },
    ...(isAdmin ? [{ name: 'System Users', path: '/users', icon: <UserSquare2 size={20} /> }] : []),
    { name: 'Analytics Reports', path: '/reports', icon: <BarChart3 size={20} /> }
  ];

  return (
    <aside className="sidebar-container">
      <div className="logo-section">
        <div className="logo-badge">N</div>
        <div className="logo-title">
          <span className="title-bold">NATIONAL</span>
          <span className="title-sub">HR MANAGER</span>
        </div>
      </div>

      <nav className="nav-menu">
        {menuItems.map((item, idx) => (
          <NavLink
            key={idx}
            to={item.path}
            className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
          >
            <span className="item-icon">{item.icon}</span>
            <span className="item-name">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="company-tag">© 2026 National Corp</div>
      </div>

      <style>{`
        .sidebar-container {
          width: 260px;
          background: var(--bg-secondary);
          border-right: 1px solid var(--card-border);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
        }

        .logo-section {
          height: 70px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 24px;
          border-bottom: 1px solid var(--card-border);
        }

        .logo-badge {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-sm);
          background: linear-gradient(135deg, var(--color-brand), #9066f1);
          color: white;
          font-weight: 800;
          font-family: var(--font-family);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }

        .logo-title {
          display: flex;
          flex-direction: column;
          font-family: var(--font-family);
        }
        .title-bold {
          font-size: 14px;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: 0.1em;
        }
        .title-sub {
          font-size: 10px;
          color: var(--text-muted);
          font-weight: 600;
          letter-spacing: 0.05em;
        }

        .nav-menu {
          flex: 1;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          text-decoration: none;
          font-family: var(--font-family);
          font-weight: 600;
          font-size: 14px;
          transition: var(--transition);
        }
        .menu-item:hover {
          color: var(--text-primary);
          background: var(--bg-tertiary);
          transform: translateX(4px);
        }
        .menu-item.active {
          color: white;
          background: var(--color-brand);
          box-shadow: 0 4px 15px var(--color-brand-glow);
        }

        .sidebar-footer {
          padding: 20px 24px;
          border-top: 1px solid var(--card-border);
        }
        .company-tag {
          font-family: var(--font-family);
          font-size: 11px;
          color: var(--text-muted);
          text-align: center;
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
