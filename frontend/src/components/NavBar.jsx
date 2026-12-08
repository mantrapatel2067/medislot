import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          MediSlot
        </Link>
      </div>
      <div className="navbar-links">
        {!token && (
          <Link to="/" className="nav-link">
            Login
          </Link>
        )}
        {token && role === 'patient' && (
          <>
            <Link to="/book" className="nav-link">
              Book Appointment
            </Link>
            <Link to="/my-appointments" className="nav-link">
              My Appointments
            </Link>
          </>
        )}
        {token && role === 'doctor' && (
          <Link to="/doctor" className="nav-link">
            Doctor Panel
          </Link>
        )}
        {token && (
          <>
            <span className="nav-user">
              {user?.name} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn-secondary">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
