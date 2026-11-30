import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBriefcase, FaUser, FaBars, FaTimes, FaShieldAlt, FaBuilding, FaUserGraduate } from 'react-icons/fa';
import { AuthContext } from '../App';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const getRoleIcon = () => {
    if (!user) return null;
    switch (user.role) {
      case 'admin': return <FaShieldAlt />;
      case 'employer': return <FaBuilding />;
      default: return <FaUserGraduate />;
    }
  };

  const getRoleLabel = () => {
    if (!user) return '';
    switch (user.role) {
      case 'admin': return 'Admin';
      case 'employer': return 'Recruiter';
      default: return 'Candidate';
    }
  };

  return (
    <nav className={`navbar ${user ? `navbar-${user.role}` : ''}`}>
      <Link to="/" className="nav-brand">
        <FaBriefcase /> HirePrep
      </Link>

      <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
        <Link to="/" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Home</Link>
        <Link to="/jobs" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Jobs</Link>

        {user ? (
          <>
            <Link to="/dashboard" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
            {user.role === 'employer' && <Link to="/post-job" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Post Job</Link>}
            {user.role === 'admin' && <Link to="/admin" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Admin Panel</Link>}
            {user.role === 'candidate' && <Link to="/resume-parse" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Resume Parse</Link>}

            <div className="user-menu">
              <button className={`nav-user-btn role-btn-${user.role}`} onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <span className="nav-role-icon">{getRoleIcon()}</span>
                <span className="nav-user-name">{user.name}</span>
                <span className={`nav-role-badge role-badge-${user.role}`}>{getRoleLabel()}</span>
              </button>
              {userMenuOpen && (
                <>
                  <div className="dropdown-overlay" onClick={() => setUserMenuOpen(false)}></div>
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <span className="dropdown-user-name">{user.name}</span>
                      <span className={`dropdown-role-tag role-badge-${user.role}`}>{getRoleLabel()}</span>
                    </div>
                    <Link to="/profile" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <FaUser style={{ marginRight: '8px' }} /> My Profile
                    </Link>
                    <button onClick={handleLogout} className="dropdown-item dropdown-item-danger">Logout</button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="nav-auth">
            <Link to="/admin-login" className="nav-link" onClick={() => setMobileMenuOpen(false)} style={{ color: '#8b5cf6', fontWeight: '600', fontSize: '0.9rem' }}>Admin</Link>
            <Link to="/login" className="nav-btn nav-btn-outline" onClick={() => setMobileMenuOpen(false)}>Login</Link>
            <Link to="/register" className="nav-btn nav-btn-primary" onClick={() => setMobileMenuOpen(false)}>Register</Link>
          </div>
        )}
      </div>

      <button className="mobile-menu-icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
      </button>
    </nav>
  );
};

export default Navbar;
