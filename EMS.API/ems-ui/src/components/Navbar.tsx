import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">EMS Portal</Link>
      <div className="navbar-nav">
        <Link to="/" className="nav-link">Dashboard</Link>
        <Link to="/employees" className="nav-link">Employees</Link>
        <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>Logout</button>
      </div>
    </nav>
  );
}
