import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';

interface Stats {
  totalEmployees: number;
  totalDepartments: number;
  totalSalaryBudget: number;
  hiringTrend: { month: string; count: number }[];
  departmentStats: { id: number; departmentName: string; employeeCount: number; totalSalary: number }[];
  attendanceSummary: { totalRecords: number; present: number; absent: number; late: number };
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/reports/stats');
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      }
    };
    fetchStats();
  }, []);

  if (!stats) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p>Loading dashboard...</p>
        </div>
      </>
    );
  }

  const totalAttendance = stats.attendanceSummary.totalRecords || 1;

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Dashboard</h1>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="card">
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Total Employees</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.totalEmployees}</p>
          </div>
          <div className="card">
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Departments</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#059669' }}>{stats.totalDepartments}</p>
          </div>
          <div className="card">
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Salary Budget</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#d97706' }}>₹{stats.totalSalaryBudget.toLocaleString()}</p>
          </div>
          <div className="card">
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Attendance Records</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#7c3aed' }}>{stats.attendanceSummary.totalRecords}</p>
          </div>
        </div>

        {/* Two column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>

          {/* Hiring Trend */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>📈 Hiring Trend</h3>
            {stats.hiringTrend.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No hiring data available yet.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '150px' }}>
                {stats.hiringTrend.map((item, i) => {
                  const maxCount = Math.max(...stats.hiringTrend.map(h => h.count));
                  const heightPct = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>{item.count}</span>
                      <div style={{
                        width: '100%', maxWidth: '40px',
                        height: `${Math.max(heightPct, 5)}%`,
                        backgroundColor: 'var(--primary)',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s'
                      }} />
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginTop: '0.25rem', writingMode: 'vertical-rl' }}>{item.month}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Attendance Summary */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>📊 Attendance Summary</h3>
            {stats.attendanceSummary.totalRecords === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No attendance data available yet.</p>
            ) : (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem' }}>Present</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#059669' }}>
                      {stats.attendanceSummary.present} ({((stats.attendanceSummary.present / totalAttendance) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(stats.attendanceSummary.present / totalAttendance) * 100}%`, backgroundColor: '#059669', borderRadius: '4px' }} />
                  </div>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem' }}>Absent</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#dc2626' }}>
                      {stats.attendanceSummary.absent} ({((stats.attendanceSummary.absent / totalAttendance) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(stats.attendanceSummary.absent / totalAttendance) * 100}%`, backgroundColor: '#dc2626', borderRadius: '4px' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem' }}>Late</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#d97706' }}>
                      {stats.attendanceSummary.late} ({((stats.attendanceSummary.late / totalAttendance) * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(stats.attendanceSummary.late / totalAttendance) * 100}%`, backgroundColor: '#d97706', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Department Growth */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>🏢 Department Growth</h3>
          {stats.departmentStats.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No department data available yet.</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Department</th>
                    <th>Employees</th>
                    <th>Total Salary</th>
                    <th>Distribution</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.departmentStats.map(dept => (
                    <tr key={dept.id}>
                      <td style={{ fontWeight: 500 }}>{dept.departmentName}</td>
                      <td>{dept.employeeCount}</td>
                      <td>₹{dept.totalSalary.toLocaleString()}</td>
                      <td style={{ width: '40%' }}>
                        <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            width: `${stats.totalEmployees > 0 ? (dept.employeeCount / stats.totalEmployees) * 100 : 0}%`,
                            backgroundColor: 'var(--primary)',
                            borderRadius: '4px',
                            minWidth: dept.employeeCount > 0 ? '4px' : '0'
                          }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
