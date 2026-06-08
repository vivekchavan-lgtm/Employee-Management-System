import { api } from '../services/api';
import Navbar from '../components/Navbar';

export default function Reports() {
  const downloadFile = async (endpoint: string, filename: string) => {
    try {
      const response = await api.get(endpoint, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to download report.");
    }
  };

  const reportCards = [
    {
      title: 'Employee Directory',
      description: 'Full list of all employees with their details including name, email, phone, salary and department.',
      icon: '👥',
      action: () => downloadFile('/reports/employees/csv', 'employees_report.csv')
    },
    {
      title: 'Department Report',
      description: 'Department overview with employee count and total salary budget per department.',
      icon: '🏢',
      action: () => downloadFile('/reports/departments/csv', 'departments_report.csv')
    },
    {
      title: 'Attendance Report',
      description: 'Complete attendance records with employee names, dates, status and check-in/out times.',
      icon: '📋',
      action: () => downloadFile('/reports/attendance/csv', 'attendance_report.csv')
    },
    {
      title: 'Salary Report',
      description: 'Salary breakdown by employee with department information for payroll analysis.',
      icon: '💰',
      action: () => downloadFile('/reports/salary/csv', 'salary_report.csv')
    }
  ];

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Reports</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Download CSV reports for employee directory, departments, attendance, and salary data.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {reportCards.map((report, index) => (
            <div key={index} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{report.icon}</div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 600 }}>{report.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                  {report.description}
                </p>
              </div>
              <button onClick={report.action} className="btn btn-primary" style={{ width: '100%' }}>
                Download CSV
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
