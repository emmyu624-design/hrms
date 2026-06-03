import React, { useState, useEffect } from 'react';
import { departmentService } from '../../services/departmentService';
import { authService } from '../../services/authService';
import { Network, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const currentUser = authService.getCurrentUser();
  const canModify = ['admin', 'hr'].includes(currentUser?.role);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const data = await departmentService.getAll();
      setDepartments(data);
    } catch (err) {
      setError('Failed to fetch departments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditId(dept.id);
    setName(dept.name);
    setDescription(dept.description || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) {
      setError('Department name is required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editId) {
        // Edit Mode
        await departmentService.update(editId, { name, description });
      } else {
        // Add Mode
        await departmentService.create({ name, description });
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save department');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, deptName) => {
    if (!window.confirm(`Are you sure you want to delete the department "${deptName}"? (This will unassign all employees in this department)`)) {
      return;
    }

    try {
      await departmentService.delete(id);
      setDepartments(departments.filter((d) => d.id !== id));
    } catch (err) {
      setError('Failed to delete department');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="department-list-container animate-fade-in">
      <div className="list-header-row">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">Configure organizational units and descriptions.</p>
        </div>
        {canModify && (
          <button onClick={openAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Create Department</span>
          </button>
        )}
      </div>

      {error && !isModalOpen && (
        <div className="alert-message danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid of departments */}
      <div className="departments-grid">
        {departments.length === 0 ? (
          <div className="card text-center no-data">No departments registered.</div>
        ) : (
          departments.map((dept) => (
            <div key={dept.id} className="card dept-card">
              <div className="dept-icon-wrapper">
                <Network size={20} />
              </div>
              
              <h3>{dept.name}</h3>
              <p className="dept-description">
                {dept.description || 'No description provided.'}
              </p>

              {canModify && (
                <div className="dept-card-actions">
                  <button 
                    onClick={() => openEditModal(dept)} 
                    className="action-btn edit"
                    title="Edit Department"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => handleDelete(dept.id, dept.name)} 
                    className="action-btn delete"
                    title="Delete Department"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Interactive Modal Popup */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-fade-in">
            <div className="modal-header">
              <h3>{editId ? 'Modify Department' : 'Create Department'}</h3>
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
                <label className="form-label">Department Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Sales, Quality Assurance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Scope</label>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="Describe the department's role..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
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
                  {saving ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .department-list-container {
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

        .departments-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .dept-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 24px;
        }

        .dept-icon-wrapper {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-sm);
          background: rgba(99, 102, 241, 0.1);
          color: var(--color-brand);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .dept-card h3 {
          font-family: var(--font-family);
          font-size: 17px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .dept-description {
          font-family: var(--font-family);
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 24px;
          flex: 1;
        }

        .dept-card-actions {
          display: flex;
          gap: 8px;
          align-self: flex-end;
        }

        .no-data {
          grid-column: 1 / -1;
          padding: 40px;
          color: var(--text-muted);
        }

        /* Modal classes */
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

        .modal-form textarea {
          resize: vertical;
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
          width: 28px;
          height: 28px;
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

        .action-btn.delete:hover {
          color: var(--color-danger);
          border-color: var(--color-danger);
          background: var(--color-danger-bg);
        }
      `}</style>
    </div>
  );
};

export default DepartmentList;
