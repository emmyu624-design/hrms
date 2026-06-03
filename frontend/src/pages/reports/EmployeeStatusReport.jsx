import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { BarChart3, Printer, Calendar, DollarSign, TrendingUp, Users, AlertCircle } from 'lucide-react';

const EmployeeStatusReport = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/employee-status');
      setReportData(res.data);
    } catch (err) {
      setError('Failed to fetch analytics report');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (error || !reportData) {
    return (
      <div className="card error-card">
        <AlertCircle size={24} className="text-danger" />
        <h3>Failed to load report</h3>
        <p>{error}</p>
      </div>
    );
  }

  const { summary, departmentDistribution, statusDistribution } = reportData;

  return (
    <div className="report-page-container animate-fade-in">
      {/* Header bar */}
      <div className="list-header-row no-print">
        <div>
          <h1 className="page-title">HR Analytics & Reports</h1>
          <p className="page-subtitle">Examine payroll budgets, staff distributions and print summary profiles.</p>
        </div>
        <button onClick={handlePrint} className="btn btn-secondary">
          <Printer size={16} />
          <span>Print Summary Report</span>
        </button>
      </div>

      {/* Print-only Header */}
      <div className="print-only print-header">
        <h1>National Corporation - Executive HR Report</h1>
        <p>Generated on: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</p>
        <hr className="print-divider" />
      </div>

      {/* Summary grid */}
      <div className="stat-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <Users size={18} />
          </div>
          <div>
            <div className="stat-value">{summary.totalEmployees}</div>
            <div className="stat-label">Total Staff</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon">
            <DollarSign size={18} />
          </div>
          <div>
            <div className="stat-value">${Number(summary.totalSalaryExpenses).toLocaleString()}</div>
            <div className="stat-label">Monthly Payroll</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon text-emerald">
            <TrendingUp size={18} />
          </div>
          <div>
            <div className="stat-value">${Math.round(summary.averageSalary).toLocaleString()}</div>
            <div className="stat-label">Average Salary</div>
          </div>
        </div>
      </div>

      {/* Two Columns Grid */}
      <div className="report-columns-grid">
        {/* Payroll by Department Table */}
        <div className="card report-table-card">
          <h3 className="section-title">Department Payroll Breakdown</h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Headcount</th>
                  <th>Monthly Expenses</th>
                  <th>Avg Salary</th>
                </tr>
              </thead>
              <tbody>
                {departmentDistribution.map((dept, idx) => {
                  const avg = dept.employee_count > 0 ? (dept.total_salary / dept.employee_count) : 0;
                  return (
                    <tr key={idx}>
                      <td className="bold-text">{dept.department_name}</td>
                      <td>{dept.employee_count}</td>
                      <td className="text-emerald font-bold">${Number(dept.total_salary).toLocaleString()}</td>
                      <td>${Math.round(avg).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Graphical SVG Department Budget share */}
        <div className="card report-visuals-card no-print">
          <h3 className="section-title">Budget Distribution</h3>
          <div className="svg-chart-container">
            <svg viewBox="0 0 400 200" width="100%" height="100%">
              {departmentDistribution.map((dept, idx) => {
                const totalExpenses = summary.totalSalaryExpenses || 1;
                const ratio = dept.total_salary / totalExpenses;
                
                // SVG coordinates
                const barWidth = 240;
                const fillWidth = ratio * barWidth;
                const startY = 30 + idx * 35;
                const colors = ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];
                const color = colors[idx % colors.length];

                return (
                  <g key={idx}>
                    {/* Dept Name */}
                    <text x="10" y={startY + 12} fill="var(--text-primary)" fontSize="10" fontWeight="700">
                      {dept.department_name.length > 12 ? `${dept.department_name.slice(0, 10)}.` : dept.department_name}
                    </text>
                    {/* Background Bar */}
                    <rect x="100" y={startY} width={barWidth} height={14} rx="3" fill="var(--bg-tertiary)" />
                    {/* Fill Bar */}
                    <rect x="100" y={startY} width={fillWidth} height={14} rx="3" fill={color} />
                    {/* Value Badge */}
                    <text x="350" y={startY + 12} fill="var(--text-secondary)" fontSize="9" fontWeight="700">
                      {Math.round(ratio * 100)}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      <style>{`
        .report-page-container {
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

        .report-columns-grid {
          display: grid;
          grid-template-columns: 3fr 2fr;
          gap: 25px;
        }

        @media (max-width: 900px) {
          .report-columns-grid {
            grid-template-columns: 1fr;
          }
        }

        .section-title {
          font-family: var(--font-family);
          font-size: 15px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 20px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--card-border);
          padding-bottom: 10px;
        }

        .svg-chart-container {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 180px;
        }

        .text-emerald { color: var(--color-success); }
        .font-bold { font-weight: 700; }
        .bold-text { font-weight: 700; }

        /* Print formatting */
        .print-only {
          display: none;
        }

        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .card {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin-bottom: 20px;
          }
          .report-columns-grid {
            grid-template-columns: 1fr !important;
          }
          .custom-table th {
            background: #eee !important;
            color: black !important;
            border-bottom: 2px solid black !important;
          }
          .custom-table td {
            color: black !important;
            border-bottom: 1px solid #ccc !important;
          }
          .stat-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 10px !important;
          }
          .stat-icon {
            display: none !important;
          }
          .print-header {
            margin-bottom: 30px;
          }
          .print-divider {
            border: none;
            border-top: 2px solid black;
            margin-top: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default EmployeeStatusReport;
