import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">🎯</span>
            Placement Portal
          </Link>
          <nav className="nav">
            <Link to="/">Home</Link>
            <Link to="/jobs">Jobs</Link>
            {user ? (
              <>
                <Link to={user.role === 'student' ? '/dashboard' : user.role === 'recruiter' ? '/recruiter' : '/admin'}>
                  Dashboard
                </Link>
                <button onClick={logout} className="btn btn-secondary">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Login</Link>
                <Link to="/register" className="btn btn-primary">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <p>© 2025 Placement Portal. Connecting students with opportunities.</p>
        </div>
      </footer>
    </div>
  );
}
