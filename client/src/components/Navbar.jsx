import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">BugTrackr</Link>
      {user && (
        <div className="nav-right">
          <span>Hi, {user.name}</span>
          <button className="btn btn-light" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
