import React, { useState, useEffect } from 'react';
import { positionService } from '../../services/positionService';
import { departmentService } from '../../services/departmentService';
import { authService } from '../../services/authService';
import { Briefcase, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

const PositionList = () => {
  const [positions, setPositions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [basicSalary, setBasicSalary] = useState('');
  const [saving, setSaving] = useState(false);

  const currentUser = authService.getCurrentUser();
  const canModify = ['admin', 'hr'].includes(currentUser?.role);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [posData, deptData] = await Promise.all([
        positionService.getAll(),
        departmentService.getAll()
      ]);
      setPositions(posData);
      setDepartments(deptData);
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditId(null);
    setTitle('');
    setSelectedDept('');
    setBasicSalary('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (pos) => {
    setEditId(pos.id);
    setTitle(pos.title);
    setSelectedDept(pos.department_id || '');
    setBasicSalary(pos.basic_salary || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !basicSalary) {
      setError('Title and basic salary are required');
      return;
    }

    if (isNaN(basicSalary) || Number(basicSalary) < 0) {
      setError('Salary must be a positive number');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const data = {
        title,
        department_id: selectedDept || null,
        basic_salary: Number(basicSalary)
      };

      if (editId) {
        await positionService.update(editId, data);
      } else {
        await positionService.create(data);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save position');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, titleName) => {
    if (!window.confirm(`Are you sure you want to delete position "${titleName}"? (This will unassign all employees holding this position)`)) {
      return;
    }

    try {
      await positionService.delete(id);
      setPositions(positions.filter((p) => p.id !== id));
    } catch (err) {
      setError('Failed to delete position');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="position-list-container animate-fade-in">
      <div className="list-header-row">
        <div>
          <h1 className="page-title">Job Positions</h1>
          <p className="page-subtitle">Configure company roles, department links, and standard base salaries.</p>
        </div>
        {canModify && (
          <button onClick={openAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Create Position</span>
          </button>
        )}
      </div>

      {error && !isModalOpen && (
        <div className="alert-message danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Grid listing positions as clean cards */}
      <div className="positions-grid">
        {positions.length === 0 ? (
          <div className="card text-center no-data">No positions configured yet.</div>
        ) : (
          positions.map((pos) => (
            <div key={pos.id} className="card pos-card">
              <div className="pos-card-header">
                <div className="pos-icon-wrapper">
                  <Briefcase size={20} />
                </div>
                {canModify && (
                  <div className="pos-card-actions">
                    <button 
                      onClick={() => openEditModal(pos)} 
                      className="action-btn edit"
                      title="Edit Position"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={() => handleDelete(pos.id, pos.title)} 
                      className="action-btn delete"
                      title="Delete Position"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>

              <h3>{pos.title}</h3>
              
              <div className="pos-detail-row">
                <span className="detail-label">Department</span>
                <span className="detail-value text-indigo">{pos.department_name || 'Unassigned'}</span>
              </div>

              <div className="pos-detail-row">
                <span className="detail-label">Base Salary</span>
                <span className="detail-value text-emerald font-bold">
                  ${Number(pos.basic_salary || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Popup */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-fade-in">
            <div className="modal-header">
              <h3>{editId ? 'Modify Job Position' : 'Create Job Position'}</h3>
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
                <label className="form-label">Position Title *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Lead Designer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department Assignment</label>
                <select
                  className="form-control"
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                >
                  <option value="">Select Department...</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Monthly Basic Salary ($ USD) *</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="e.g. 5000"
                  value={basicSalary}
                  onChange={(e) => setBasicSalary(e.target.value)}
                  required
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
                  {saving ? 'Saving...' : 'Save Position'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .position-list-container {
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

        .positions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }

        .pos-card {
          padding: 24px;
        }

        .pos-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .pos-icon-wrapper {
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

        .pos-card-actions {
          display: flex;
          gap: 6px;
        }

        .pos-card h3 {
          font-family: var(--font-family);
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 16px;
        }

        .pos-detail-row {
          display: flex;
          justify-content: space-between;
          font-family: var(--font-family);
          font-size: 13px;
          padding: 8px 0;
          border-top: 1px dashed var(--card-border);
        }

        .detail-label {
          color: var(--text-muted);
        }

        .detail-value {
          font-weight: 600;
        }

        .text-indigo { color: var(--color-brand); }
        .text-emerald { color: var(--color-success); }
        .font-bold { font-weight: 700; }

        .no-data {
          grid-column: 1 / -1;
          padding: 40px;
          color: var(--text-muted);
        }

        /* Modal styling variables */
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

        .action-btn.delete:hover {
          color: var(--color-danger);
          border-color: var(--color-danger);
          background: var(--color-danger-bg);
        }
      `}</style>
    </div>
  );
};

export default PositionList;
