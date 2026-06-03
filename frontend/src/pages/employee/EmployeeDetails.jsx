import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { authService } from '../../services/authService';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Mail, 
  Phone, 
  Calendar, 
  DollarSign, 
  Network, 
  Briefcase,
  User
} from 'lucide-react';

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUser = authService.getCurrentUser();
  const canModify = ['admin', 'hr'].includes(currentUser?.role);

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const data = await employeeService.getById(id);
        setEmployee(data);
      } catch (err) {
        setError('Failed to load employee details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete employee "${employee.first_name} ${employee.last_name}"?`)) {
      return;
    }

    try {
      await employeeService.delete(id);
      navigate('/employees');
    } catch (err) {
      setError('Failed to delete employee profile');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (error || !employee) {
    return (
      <div className="card error-card">
        <h3>Error Loading Profile</h3>
        <p>{error || 'Employee not found'}</p>
        <Link to="/employees" className="btn btn-primary mt-3">Back to Directory</Link>
      </div>
    );
  }

  return (
    <div className="employee-details-container animate-fade-in">
      <div className="form-header-row">
        <Link to="/employees" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Directory</span>
        </Link>
        
        <div className="profile-actions-wrapper">
          <h1 className="page-title">Employee Profile</h1>
          
          {canModify && (
            <div className="profile-buttons">
              <Link to={`/employees/edit/${employee.id}`} className="btn btn-secondary">
                <Edit size={16} />
                <span>Edit Profile</span>
              </Link>
              <button onClick={handleDelete} className="btn btn-danger">
                <Trash2 size={16} />
                <span>Delete Record</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="profile-grid">
        {/* Left Side: Avatar Card */}
        <div className="card avatar-profile-card">
          <div className="big-avatar">
            <User size={64} />
          </div>
          <h2>{employee.first_name} {employee.last_name}</h2>
          <span className="profile-job-title">{employee.position_title || 'No Role Assigned'}</span>
          
          <div className="profile-department-badge">
            <Network size={14} />
            <span>{employee.department_name || 'Unassigned'}</span>
          </div>

          <span className={`badge badge-${employee.status || 'active'} mt-3`}>
            {employee.status}
          </span>
        </div>

        {/* Right Side: Details Card */}
        <div className="card profile-info-card">
          <h3 className="section-title">Professional Information</h3>
          
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">
                <Mail size={16} />
                <span>Email Address</span>
              </div>
              <div className="info-value">{employee.email}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <Phone size={16} />
                <span>Phone Number</span>
              </div>
              <div className="info-value">{employee.phone}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <Calendar size={16} />
                <span>Hire Date</span>
              </div>
              <div className="info-value">
                {employee.hire_date ? new Date(employee.hire_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'N/A'}
              </div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <DollarSign size={16} />
                <span>Current Salary</span>
              </div>
              <div className="info-value salary-highlight">
                ${Number(employee.salary || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} / month
              </div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <Briefcase size={16} />
                <span>System ID</span>
              </div>
              <div className="info-value">EMP-ID-{String(employee.id).padStart(4, '0')}</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .employee-details-container {
          display: flex;
          flex-direction: column;
          gap: 25px;
        }

        .profile-actions-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          flex-wrap: wrap;
          gap: 15px;
        }

        .profile-buttons {
          display: flex;
          gap: 10px;
        }

        .profile-grid {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 25px;
        }

        @media (max-width: 768px) {
          .profile-grid {
            grid-template-columns: 1fr;
          }
        }

        .avatar-profile-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 40px 20px;
        }

        .big-avatar {
          width: 110px;
          height: 110px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-brand), #9066f1);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
          box-shadow: 0 10px 25px var(--color-brand-glow);
        }

        .avatar-profile-card h2 {
          font-family: var(--font-family);
          font-size: 22px;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 4px;
        }

        .profile-job-title {
          font-family: var(--font-family);
          font-size: 14px;
          color: var(--text-secondary);
          font-weight: 600;
          margin-bottom: 16px;
        }

        .profile-department-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: var(--bg-tertiary);
          border: 1px solid var(--card-border);
          border-radius: var(--radius-sm);
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .profile-info-card {
          padding: 35px;
        }

        .section-title {
          font-family: var(--font-family);
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 25px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--card-border);
          padding-bottom: 12px;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .info-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .info-value {
          font-family: var(--font-family);
          font-size: 15px;
          font-weight: 600;
          color: var(--text-primary);
        }

        .salary-highlight {
          color: var(--color-success);
        }

        .mt-3 { margin-top: 16px; }

        .error-card {
          text-align: center;
          padding: 40px;
        }
      `}</style>
    </div>
  );
};

export default EmployeeDetails;
