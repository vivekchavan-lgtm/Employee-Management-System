import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import Navbar from '../components/Navbar';

export default function EmployeeForm() {
  const [employee, setEmployee] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    salary: 0,
    departmentId: 1,
    joiningDate: new Date().toISOString().split('T')[0]
  });
  
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  useEffect(() => {
    if (isEditMode) {
      const fetchEmployee = async () => {
        try {
          const response = await api.get(`/employees/${id}`);
          // Format date for the input
          const formattedData = {
            ...response.data,
            joiningDate: response.data.joiningDate ? response.data.joiningDate.split('T')[0] : ''
          };
          setEmployee(formattedData);
        } catch (error) {
          console.error("Error fetching employee:", error);
        }
      };
      fetchEmployee();
    }
  }, [id, isEditMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEmployee(prev => ({
      ...prev,
      [name]: name === 'salary' || name === 'departmentId' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        // include ID in the payload for PUT request
        await api.put(`/employees/${id}`, { ...employee, id: Number(id) });
      } else {
        await api.post('/employees', employee);
      }
      navigate('/employees');
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("Failed to save employee.");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">{isEditMode ? 'Edit Employee' : 'Add Employee'}</h1>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" className="form-control" name="firstName" value={employee.firstName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" className="form-control" name="lastName" value={employee.lastName} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" name="email" value={employee.email} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input type="text" className="form-control" name="phone" value={employee.phone} onChange={handleChange} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Salary</label>
                <input type="number" className="form-control" name="salary" value={employee.salary} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Department ID</label>
                <input type="number" className="form-control" name="departmentId" value={employee.departmentId} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Joining Date</label>
                <input type="date" className="form-control" name="joiningDate" value={employee.joiningDate} onChange={handleChange} required />
              </div>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ marginRight: '1rem' }}>Save</button>
              <button type="button" className="btn btn-danger" onClick={() => navigate('/employees')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
