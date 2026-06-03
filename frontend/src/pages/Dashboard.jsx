import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  Users, 
  Network, 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  Database,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { employeeService } from '../services/employeeService';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch report stats
        const reportRes = await api.get('/reports/employee-status');
        setStats(reportRes.data);

        // Fetch employees to get recent ones
        const employees = await employeeService.getAll();
        // Sort by id descending or hire_date descending and take top 5
        const sorted = [...employees]
          .sort((a, b) => b.id - a.id)
          .slice(0, 5);
        setRecentEmployees(sorted);

        // Fetch health to determine whether backend is using JSON fallback
        try {
          const h = await fetch('/health');
          if (h.ok) {
            const j = await h.json();
            setIsFallback(Boolean(j.fallbackMode));
          }
        } catch (e) {
          console.warn('Health check failed', e.message);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard metrics');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (error) {
    return (
      <div className="error-box card">
        <AlertCircle size={24} className="error-icon" />
        <h3>Error loading Dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  const { summary, statusDistribution, departmentDistribution } = stats || {};

  // Color helper for departments
  const getDeptColor = (idx) => {
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];
    return colors[idx % colors.length];
  };

  return (
    <div className="dashboard-container">
      {/* Welcome header */}
      <div className="dashboard-header-row">
        <div>
          <h1 className="page-title">Executive Dashboard</h1>
          <p className="page-subtitle">Real-time indicators and organizational breakdown metrics.</p>
        </div>
        <div className="db-indicator-badge">
          <Database size={14} />
          <span>{isFallback ? 'Local JSON Engine Persistence' : 'MySQL Connection Active'}</span>
        </div>
      </div>

      {/* Grid statistics */}
      <div className="stat-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <Users size={22} />
          </div>
          <div>
            <div className="stat-value">{summary?.totalEmployees || 0}</div>
            <div className="stat-label">Total Staff</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <Network size={22} />
          </div>
          <div>
            <div className="stat-value">{summary?.totalDepartments || 0}</div>
            <div className="stat-label">Departments</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <Briefcase size={22} />
          </div>
          <div>
            <div className="stat-value">{summary?.totalPositions || 0}</div>
            <div className="stat-label">Job Roles</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <DollarSign size={22} />
          </div>
          <div>
            <div className="stat-value">
              ${Number(summary?.totalSalaryExpenses || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </div>
            <div className="stat-label">Monthly Payroll</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon text-emerald">
            <TrendingUp size={22} />
          </div>
          <div>
            <div className="stat-value">
              ${Number(summary?.averageSalary || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </div>
            <div className="stat-label">Avg Salary</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Department distribution SVG Chart */}
        <div className="card chart-card">
          <h3 className="chart-title">Staffing by Department</h3>
          <div className="chart-wrapper">
            <svg viewBox="0 0 400 220" width="100%" height="100%" className="bar-chart-svg">
              {/* Grid Lines */}
              <line x1="50" y1="30" x2="380" y2="30" stroke="var(--card-border)" strokeDasharray="4 4" />
              <line x1="50" y1="80" x2="380" y2="80" stroke="var(--card-border)" strokeDasharray="4 4" />
              <line x1="50" y1="130" x2="380" y2="130" stroke="var(--card-border)" strokeDasharray="4 4" />
              <line x1="50" y1="180" x2="380" y2="180" stroke="var(--card-border)" />

              {departmentDistribution?.map((dept, index) => {
                const maxCount = Math.max(...departmentDistribution.map(d => d.employee_count), 1);
                // Calculate height relative to 150px maximum chart height
                const barHeight = (dept.employee_count / maxCount) * 130;
                const barWidth = 36;
                const gap = 30;
                const startX = 75 + index * (barWidth + gap);
                const startY = 180 - barHeight;
                const color = getDeptColor(index);

                return (
                  <g key={index} className="svg-bar-group">
                    {/* Tooltip text value */}
                    <text 
                      x={startX + barWidth / 2} 
                      y={startY - 8} 
                      textAnchor="middle" 
                      fill="var(--text-primary)" 
                      fontSize="10" 
                      fontWeight="700"
                    >
                      {dept.employee_count}
                    </text>
                    {/* Visual Bar */}
                    <rect
                      x={startX}
                      y={startY}
                      width={barWidth}
                      height={barHeight}
                      rx="4"
                      fill={color}
                      className="svg-bar"
                    />
                    {/* Label */}
                    <text
                      x={startX + barWidth / 2}
                      y="198"
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {dept.department_name.length > 10 ? `${dept.department_name.slice(0, 8)}..` : dept.department_name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Status distribution circular SVG chart */}
        <div className="card chart-card flex-column">
          <h3 className="chart-title">Employee Status Ratio</h3>
          <div className="chart-content-split">
            <div className="donut-chart-wrapper">
              <svg viewBox="0 0 120 120" width="100%" height="100%">
                {/* Circumference = 2 * PI * r = 2 * PI * 40 = 251.2 */}
                {(() => {
                  const active = statusDistribution?.active || 0;
                  const inactive = statusDistribution?.inactive || 0;
                  const terminated = statusDistribution?.terminated || 0;
                  const total = active + inactive + terminated || 1;

                  const activePct = active / total;
                  const inactivePct = inactive / total;
                  const terminatedPct = terminated / total;

                  const r = 40;
                  const strokeWidth = 12;
                  const circ = 2 * Math.PI * r;

                  const activeOffset = 0;
                  const inactiveOffset = activePct * circ;
                  const terminatedOffset = (activePct + inactivePct) * circ;

                  return (
                    <>
                      {/* Active Circle Segment */}
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="transparent"
                        stroke="var(--color-success)"
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${activePct * circ} ${circ}`}
                        strokeDashoffset={-activeOffset}
                        transform="rotate(-90 60 60)"
                      />
                      {/* Inactive Circle Segment */}
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="transparent"
                        stroke="var(--color-warning)"
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${inactivePct * circ} ${circ}`}
                        strokeDashoffset={-inactiveOffset}
                        transform="rotate(-90 60 60)"
                      />
                      {/* Terminated Circle Segment */}
                      <circle
                        cx="60"
                        cy="60"
                        r={r}
                        fill="transparent"
                        stroke="var(--color-danger)"
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${terminatedPct * circ} ${circ}`}
                        strokeDashoffset={-terminatedOffset}
                        transform="rotate(-90 60 60)"
                      />
                      {/* Doughnut Hole Center Text */}
                      <text x="60" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="14" fontWeight="800">
                        {Math.round((active / total) * 100)}%
                      </text>
                      <text x="60" y="78" textAnchor="middle" fill="var(--text-muted)" fontSize="8" fontWeight="600" letterSpacing="0.05em">
                        ACTIVE
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
            
            <div className="donut-legend">
              <div className="legend-item">
                <span className="legend-dot bg-success"></span>
                <span className="legend-label">Active ({statusDistribution?.active || 0})</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot bg-warning"></span>
                <span className="legend-label">Inactive ({statusDistribution?.inactive || 0})</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot bg-danger"></span>
                <span className="legend-label">Terminated ({statusDistribution?.terminated || 0})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent hires list */}
      <div className="card dashboard-table-card">
        <div className="card-header-row">
          <h3 className="chart-title">Recently Onboarded Employees</h3>
          <span className="table-meta-text">Showing last 5 entries</span>
        </div>
        
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEmployees.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">No employee records registered.</td>
                </tr>
              ) : (
                recentEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="bold-text">{emp.first_name} {emp.last_name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.phone}</td>
                    <td>{emp.department_name || 'Unassigned'}</td>
                    <td>
                      <span className={`badge badge-${emp.status || 'active'}`}>
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .dashboard-container {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .dashboard-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
        }

        .page-title {
          font-family: var(--font-family);
          font-size: 26px;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.2;
          margin-bottom: 4px;
        }

        .page-subtitle {
          font-family: var(--font-family);
          font-size: 14px;
          color: var(--text-secondary);
        }

        .db-indicator-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          background: rgba(99, 102, 241, 0.08);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: var(--radius-sm);
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--color-brand);
          font-weight: 600;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 25px;
        }

        @media (max-width: 900px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }

        .chart-card {
          min-height: 280px;
          display: flex;
          flex-direction: column;
        }

        .chart-title {
          font-family: var(--font-family);
          font-size: 15px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 20px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .chart-wrapper {
          flex: 1;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .bar-chart-svg {
          max-height: 200px;
        }

        .svg-bar {
          transition: height 0.6s cubic-bezier(0.16, 1, 0.3, 1), y 0.6s cubic-bezier(0.16, 1, 0.3, 1), fill 0.3s;
          cursor: pointer;
        }
        .svg-bar:hover {
          opacity: 0.85;
          filter: brightness(1.1);
        }

        .chart-content-split {
          display: flex;
          align-items: center;
          justify-content: space-around;
          flex: 1;
          gap: 15px;
          flex-wrap: wrap;
        }

        .donut-chart-wrapper {
          width: 120px;
          height: 120px;
        }

        .donut-legend {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-family);
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .legend-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .bg-success { background-color: var(--color-success); }
        .bg-warning { background-color: var(--color-warning); }
        .bg-danger { background-color: var(--color-danger); }

        .dashboard-table-card {
          margin-bottom: 10px;
        }

        .card-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .table-meta-text {
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--text-muted);
        }

        .bold-text {
          font-weight: 700;
        }

        .text-center {
          text-align: center;
        }

        .error-box {
          text-align: center;
          padding: 40px;
          color: var(--color-danger);
          max-width: 500px;
          margin: 40px auto;
        }
        .error-icon {
          margin-bottom: 16px;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
