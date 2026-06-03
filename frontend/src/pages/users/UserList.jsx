import React, { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import { authService } from '../../services/authService';
import { User, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [saving, setSaving] = useState(false);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      setError('Failed to fetch system users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditId(null);
    setUsername('');
    setEmail('');
    setPassword('');
    setRole('employee');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditId(u.id);
    setUsername(u.username);
    setEmail(u.email);
    setPassword(''); // blank means do not modify
    setRole(u.role);
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !email || (!editId && !password)) {
      setError('All asterisk (*) fields are required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const data = { username, email, role };
      if (password) {
        data.password = password;
      }

      if (editId) {
        await userService.update(editId, data);
      } else {
        await userService.create(data);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user account');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (currentUser?.id === id) {
      alert('You cannot delete your own logged-in session account!');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user account "${name}"?`)) {
      return;
    }

    try {
      await userService.delete(id);
      setUsers(users.filter((u) => u.id !== id));
    } catch (err) {
      setError('Failed to delete user account');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="user-list-container animate-fade-in">
      <div className="list-header-row">
        <div>
          <h1 className="page-title">System Users</h1>
          <p className="page-subtitle">Manage administrative login credentials, access permissions and security roles.</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={18} />
          <span>Create Account</span>
        </button>
      </div>

      {error && !isModalOpen && (
        <div className="alert-message danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid listing system users */}
      <div className="users-grid">
        {users.map((u) => (
          <div key={u.id} className="card user-card">
            <div className="user-card-header">
              <div className="user-icon-wrapper">
                <User size={20} />
              </div>
              <div className="user-card-actions">
                <button 
                  onClick={() => openEditModal(u)} 
                  className="action-btn edit"
                  title="Edit Account"
                >
                  <Edit2 size={12} />
                </button>
                <button 
                  onClick={() => handleDelete(u.id, u.username)} 
                  className="action-btn delete"
                  title="Delete Account"
                  disabled={currentUser?.id === u.id}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>

            <h3>{u.username}</h3>
            <span className="user-email-text">{u.email}</span>

            <div className="user-detail-row">
              <span className="detail-label">Access Level</span>
              <span className={`role-badge role-${u.role}`}>{u.role}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Popup */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-fade-in">
            <div className="modal-header">
              <h3>{editId ? 'Modify System Account' : 'Create System Account'}</h3>
              <button className="close-modal" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            
            {error && (
              <div className="alert-message danger modal-alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. jdoe_admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={!!editId} // Keep username immutable for convenience
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="admin.doe@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Password {editId ? '(Leave blank to keep unchanged)' : '*'}
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder={editId ? '••••••••' : 'Enter account password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editId}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Security Access Level</label>
                <select
                  className="form-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="admin">Administrator</option>
                  <option value="hr">HR Personnel</option>
                  <option value="manager">Department Manager</option>
                  <option value="employee">Standard Employee</option>
                </select>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .user-list-container {
          display: flex;
          flex-direction: column;
          gap: 25px;
        }

        .list-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
        }

        .users-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .user-card {
          padding: 24px;
        }

        .user-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .user-icon-wrapper {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-sm);
          background: rgba(99, 102, 241, 0.1);
          color: var(--color-brand);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .user-card-actions {
          display: flex;
          gap: 6px;
        }

        .user-card h3 {
          font-family: var(--font-family);
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .user-email-text {
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--text-muted);
          display: block;
          margin-bottom: 20px;
        }

        .user-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: var(--font-family);
          font-size: 13px;
          padding-top: 12px;
          border-top: 1px dashed var(--card-border);
        }

        .detail-label {
          color: var(--text-muted);
        }

        .role-badge {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .role-admin { background: rgba(99, 102, 241, 0.15); color: var(--color-brand); }
        .role-hr { background: var(--color-success-bg); color: var(--color-success); }
        .role-manager { background: var(--color-info-bg); color: var(--color-info); }
        .role-employee { background: var(--color-warning-bg); color: var(--color-warning); }

        /* Modal popup layout styling */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
        }

        .modal-card {
          background: var(--bg-secondary);
          border: 1px solid var(--card-border);
          box-shadow: var(--shadow-lg);
          border-radius: var(--radius-md);
          width: 90%;
          max-width: 480px;
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid var(--card-border);
        }
        .modal-header h3 {
          font-family: var(--font-family);
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
        }

        .close-modal {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }
        .close-modal:hover {
          color: var(--text-primary);
        }

        .modal-form {
          padding: 24px;
        }

        .modal-alert {
          margin: 16px 24px 0 24px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
        }

        .alert-message {
          padding: 12px 18px;
          border-radius: var(--radius-sm);
          font-family: var(--font-family);
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .alert-message.danger {
          background: var(--color-danger-bg);
          border: 1px solid var(--color-danger-border);
          color: var(--color-danger);
        }

        .action-btn {
          width: 26px;
          height: 26px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
          border: 1px solid var(--card-border);
          background: var(--bg-tertiary);
          color: var(--text-secondary);
        }

        .action-btn.edit:hover {
          color: var(--color-brand);
          border-color: var(--color-brand);
          background: var(--color-brand-glow);
        }

        .action-btn.delete:hover:not(:disabled) {
          color: var(--color-danger);
          border-color: var(--color-danger);
          background: var(--color-danger-bg);
        }
        .action-btn.delete:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default UserList;
