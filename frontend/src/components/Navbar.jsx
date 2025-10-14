import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div>
        <h1>📚 Smart Library</h1>
      </div>
      
      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/books">Books</Link>
            {user.role === 'admin' && <Link to="/users">Users</Link>}
            {user.role === 'admin' && <Link to="/borrow-records">Borrow Records</Link>}
            <Link to="/my-borrows">My Borrows</Link>
            <Link to="/profile">Profile</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span>Welcome, {user.name} ({user.role})</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;