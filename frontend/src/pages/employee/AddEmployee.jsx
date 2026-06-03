import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import { positionService } from '../../services/positionService';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

const AddEmployee = () => {
  const navigate = useNavigate();

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hireDate, setHireDate] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedPos, setSelectedPos] = useState('');
  const [status, setStatus] = useState('active');
  const [salary, setSalary] = useState('');

  // Dropdown states
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        const [depts, jobs] = await Promise.all([
          departmentService.getAll(),
          positionService.getAll()
        ]);
        setDepartments(depts);
        setPositions(jobs);
      } catch (err) {
        setError('Failed to load form options');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadDropdownData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone || !hireDate || !salary) {
      setError('Please fill in all required fields');
      return;
    }

    if (isNaN(salary) || Number(salary) < 0) {
      setError('Salary must be a positive number');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await employeeService.create({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        hire_date: hireDate,
        department_id: selectedDept || null,
        position_id: selectedPos || null,
        status,
        salary: Number(salary)
      });
      navigate('/employees');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register employee');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="add-employee-container animate-fade-in">
      {/* Top Header */}
      <div className="form-header-row">
        <Link to="/employees" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Directory</span>
        </Link>
        <h1 className="page-title">Register Employee</h1>
      </div>

      {error && (
        <div className="alert-message danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form */}
      <div className="card form-card">
        <form onSubmit={handleSubmit} className="hrms-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-control"
                placeholder="john.doe@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="text"
                className="form-control"
                placeholder="+1-555-0100"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hire Date *</label>
              <input
                type="date"
                className="form-control"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Salary (Monthly USD) *</label>
              <input
                type="number"
                className="form-control"
                placeholder="5500"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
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
              <label className="form-label">Position / Job Role</label>
              <select
                className="form-control"
                value={selectedPos}
                onChange={(e) => setSelectedPos(e.target.value)}
              >
                <option value="">Select Position...</option>
                {positions.map((pos) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Employment Status</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>

          <div className="form-actions-row">
            <Link to="/employees" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'Registering...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .add-employee-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-header-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .back-link {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-family);
          font-size: 13px;
          color: var(--text-secondary);
          text-decoration: none;
          width: fit-content;
          transition: var(--transition);
        }
        .back-link:hover {
          color: var(--color-brand);
          transform: translateX(-2px);
        }

        .form-card {
          padding: 30px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .form-actions-row {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid var(--card-border);
          padding-top: 24px;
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
      `}</style>
    </div>
  );
};

export default AddEmployee;
