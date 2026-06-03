import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import { authService } from '../../services/authService';
import { 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2, 
  Filter,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Authentication & Role Check
  const currentUser = authService.getCurrentUser();
  const canModify = ['admin', 'hr'].includes(currentUser?.role);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empData, deptData] = await Promise.all([
        employeeService.getAll(),
        departmentService.getAll()
      ]);
      setEmployees(empData);
      setDepartments(deptData);
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete employee "${name}"?`)) {
      return;
    }

    try {
      await employeeService.delete(id);
      setEmployees(employees.filter((emp) => emp.id !== id));
    } catch (err) {
      setError('Failed to delete employee');
      console.error(err);
    }
  };

  // Filter logic
  const filteredEmployees = employees.filter((emp) => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase();
    const email = (emp.email || '').toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    
    const matchesDept = selectedDept === '' || Number(emp.department_id) === Number(selectedDept);
    const matchesStatus = selectedStatus === '' || emp.status === selectedStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="employee-list-container">
      {/* Header block */}
      <div className="list-header-row">
        <div>
          <h1 className="page-title">Employees Directory</h1>
          <p className="page-subtitle">Manage company employee profiles, status and departments.</p>
        </div>
        {canModify && (
          <Link to="/employees/add" className="btn btn-primary">
            <Plus size={18} />
            <span>Add Employee</span>
          </Link>
        )}
      </div>

      {error && (
        <div className="alert-message danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Card */}
      <div className="card filters-card">
        <div className="filters-grid">
          <div className="search-box-wrapper">
            <Search className="search-icon" size={16} />
            <input
              type="text"
              className="form-control filter-search"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-dropdown-wrapper">
            <Filter size={14} className="filter-icon" />
            <select
              className="form-control"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-dropdown-wrapper">
            <CheckCircle size={14} className="filter-icon" />
            <select
              className="form-control"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table grid listing */}
      <div className="card table-card">
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Position</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center">No employee records match the filters.</td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="bold-text">
                      {emp.first_name} {emp.last_name}
                    </td>
                    <td>{emp.email}</td>
                    <td>{emp.department_name || 'Unassigned'}</td>
                    <td>{emp.position_title || 'Unassigned'}</td>
                    <td>
                      <span className={`badge badge-${emp.status || 'active'}`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="text-right actions-column">
                      <Link 
                        to={`/employees/details/${emp.id}`} 
                        className="action-btn view" 
                        title="View Details"
                      >
                        <Eye size={16} />
                      </Link>
                      
                      {canModify && (
                        <>
                          <Link 
                            to={`/employees/edit/${emp.id}`} 
                            className="action-btn edit" 
                            title="Edit Employee"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(emp.id, `${emp.first_name} ${emp.last_name}`)}
                            className="action-btn delete"
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .employee-list-container {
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

        .filters-card {
          padding: 16px;
        }

        .filters-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 16px;
        }

        @media (max-width: 768px) {
          .filters-grid {
            grid-template-columns: 1fr;
          }
        }

        .search-box-wrapper {
          position: relative;
        }
        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }
        .filter-search {
          padding-left: 40px;
        }

        .filter-dropdown-wrapper {
          position: relative;
        }
        .filter-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          pointer-events: none;
        }
        .filter-dropdown-wrapper select {
          padding-left: 36px;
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

        .text-right {
          text-align: right;
        }

        .actions-column {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .action-btn {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
          border: 1px solid var(--card-border);
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          text-decoration: none;
        }

        .action-btn.view:hover {
          color: var(--color-info);
          border-color: var(--color-info);
          background: var(--color-info-bg);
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

        .bold-text {
          font-weight: 700;
        }
        
        .text-center {
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default EmployeeList;
