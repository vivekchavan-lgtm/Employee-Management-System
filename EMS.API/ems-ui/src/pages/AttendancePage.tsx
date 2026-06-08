import { useEffect, useState } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
}

interface Attendance {
  id: number;
  employeeId: number;
  date: string;
  status: string;
  checkIn: string | null;
  checkOut: string | null;
}

export default function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [formData, setFormData] = useState({
    employeeId: 0,
    date: new Date().toISOString().split('T')[0],
    status: 'Present',
    checkIn: '09:00',
    checkOut: '18:00'
  });

  useEffect(() => {
    fetchEmployees();
    fetchAttendances();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, employeeId: response.data[0].id }));
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const fetchAttendances = async () => {
    try {
      const response = await api.get('/attendance');
      setAttendances(response.data);
    } catch (error) {
      console.error("Error fetching attendances:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'employeeId' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance', {
        employeeId: formData.employeeId,
        date: formData.date,
        status: formData.status,
        checkIn: formData.checkIn + ':00',
        checkOut: formData.checkOut + ':00'
      });
      fetchAttendances();
    } catch (error) {
      console.error("Error recording attendance:", error);
    }
  };

  const deleteAttendance = async (id: number) => {
    if (window.confirm('Delete this attendance record?')) {
      try {
        await api.delete(`/attendance/${id}`);
        fetchAttendances();
      } catch (error) {
        console.error("Error deleting attendance:", error);
      }
    }
  };

  const getEmployeeName = (empId: number) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? `${emp.firstName} ${emp.lastName}` : `Employee #${empId}`;
  };

  const getStatusBadgeStyle = (status: string) => {
    const base = { padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' as const };
    switch (status) {
      case 'Present': return { ...base, backgroundColor: '#d1fae5', color: '#065f46' };
      case 'Absent': return { ...base, backgroundColor: '#fee2e2', color: '#991b1b' };
      case 'Late': return { ...base, backgroundColor: '#fef3c7', color: '#92400e' };
      default: return base;
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Attendance Tracking</h1>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Record Attendance</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Employee</label>
                <select name="employeeId" className="form-control" value={formData.employeeId} onChange={handleChange}>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Date</label>
                <input type="date" name="date" className="form-control" value={formData.date} onChange={handleChange} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Status</label>
                <select name="status" className="form-control" value={formData.status} onChange={handleChange}>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Check In</label>
                <input type="time" name="checkIn" className="form-control" value={formData.checkIn} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Check Out</label>
                <input type="time" name="checkOut" className="form-control" value={formData.checkOut} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary">Record</button>
            </div>
          </form>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {attendances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center">No attendance records found.</td>
                </tr>
              ) : (
                attendances.map(att => (
                  <tr key={att.id}>
                    <td>{getEmployeeName(att.employeeId)}</td>
                    <td>{new Date(att.date).toLocaleDateString()}</td>
                    <td><span style={getStatusBadgeStyle(att.status)}>{att.status}</span></td>
                    <td>{att.checkIn ? att.checkIn.substring(0, 5) : '-'}</td>
                    <td>{att.checkOut ? att.checkOut.substring(0, 5) : '-'}</td>
                    <td>
                      <button onClick={() => deleteAttendance(att.id)} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
