import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Navbar from '../components/Navbar';

interface Department {
  id: number;
  departmentName: string;
}

export default function DepartmentList() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [newDept, setNewDept] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  const addDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    try {
      await api.post('/departments', { departmentName: newDept });
      setNewDept('');
      fetchDepartments();
    } catch (error) {
      console.error("Error adding department:", error);
    }
  };

  const deleteDepartment = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await api.delete(`/departments/${id}`);
        fetchDepartments();
      } catch (error) {
        console.error("Error deleting department:", error);
      }
    }
  };

  const startEdit = (dept: Department) => {
    setEditId(dept.id);
    setEditName(dept.departmentName);
  };

  const saveEdit = async () => {
    if (editId === null) return;
    try {
      await api.put(`/departments/${editId}`, { id: editId, departmentName: editName });
      setEditId(null);
      setEditName('');
      fetchDepartments();
    } catch (error) {
      console.error("Error updating department:", error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">Departments</h1>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={addDepartment} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Add New Department</label>
              <input
                type="text"
                className="form-control"
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                placeholder="Enter department name"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Add</button>
          </form>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Department Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center">No departments found.</td>
                </tr>
              ) : (
                departments.map(dept => (
                  <tr key={dept.id}>
                    <td>{dept.id}</td>
                    <td>
                      {editId === dept.id ? (
                        <input
                          type="text"
                          className="form-control"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      ) : (
                        dept.departmentName
                      )}
                    </td>
                    <td>
                      {editId === dept.id ? (
                        <>
                          <button onClick={saveEdit} className="btn btn-primary" style={{ marginRight: '0.5rem', padding: '0.5rem 1rem' }}>Save</button>
                          <button onClick={() => setEditId(null)} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(dept)} className="btn btn-primary" style={{ marginRight: '0.5rem', padding: '0.5rem 1rem' }}>Edit</button>
                          <button onClick={() => deleteDepartment(dept.id)} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Delete</button>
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
    </>
  );
}
