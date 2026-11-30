import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaLock, FaEnvelope, FaArrowLeft } from 'react-icons/fa';
import { AuthContext } from '../App';
import './AdminLogin.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await login(email, password);
      const token = localStorage.getItem('token');
      if (token) {
        const res = await fetch('http://localhost:5000/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        const userData = await res.json();
        if (userData.role !== 'admin') {
          localStorage.removeItem('token');
          setError('Access denied. Administrators only.');
          setLoading(false);
          window.location.href = '/admin-login';
          return;
        }
        navigate('/admin');
      }
    } catch (err) { setError(err.response?.data?.message || 'Login failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-bg-orb admin-bg-orb-1"></div>
      <div className="admin-bg-orb admin-bg-orb-2"></div>
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-shield-icon"><FaShieldAlt /></div>
          <h2>Admin Access</h2>
          <p className="admin-login-subtitle">Secure administrator portal</p>
        </div>
        {error && <div className="admin-error-msg"><FaLock style={{marginRight:'8px'}} />{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="admin-form-group"><label><FaEnvelope style={{marginRight:'8px'}} />Admin Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@hireprep.com" required /></div>
          <div className="admin-form-group"><label><FaLock style={{marginRight:'8px'}} />Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" required /></div>
          <button type="submit" className="admin-login-btn" disabled={loading}>
            {loading ? <span className="admin-btn-loading"><span className="admin-spinner"></span>Authenticating...</span> : <><FaShieldAlt style={{marginRight:'8px'}} />Sign In as Admin</>}
          </button>
        </form>
        <div className="admin-login-footer"><Link to="/login" className="admin-back-link"><FaArrowLeft style={{marginRight:'6px'}} />Back to User Login</Link></div>
      </div>
    </div>
  );
};

export default AdminLogin;
