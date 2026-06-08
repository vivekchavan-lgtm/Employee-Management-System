import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import DepartmentList from './pages/DepartmentList';
import AttendancePage from './pages/AttendancePage';
import Reports from './pages/Reports';
// A simple PrivateRoute component for beginner level
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const user = localStorage.getItem('user');
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        
        <Route path="/employees" element={
          <PrivateRoute>
            <EmployeeList />
          </PrivateRoute>
        } />
        
        <Route path="/employees/new" element={
          <PrivateRoute>
            <EmployeeForm />
          </PrivateRoute>
        } />
        
        <Route path="/employees/edit/:id" element={
          <PrivateRoute>
            <EmployeeForm />
          </PrivateRoute>
        } />
        <Route path="/departments" element={
  <PrivateRoute>
    <DepartmentList />
  </PrivateRoute>
} />

<Route path="/attendance" element={
  <PrivateRoute>
    <AttendancePage />
  </PrivateRoute>
} />

<Route path="/reports" element={
  <PrivateRoute>
    <Reports />
  </PrivateRoute>
} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
