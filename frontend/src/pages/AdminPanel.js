import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FaShieldAlt, FaUsers, FaBriefcase, FaChartBar, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';
import { AuthContext } from '../App';
import './AdminPanel.css';

const AdminPanel = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalUsers: 0, totalJobs: 0, totalApplications: 0 });
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (user?.role === 'admin') fetchData(); }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, u, j] = await Promise.all([
        axios.get('/api/admin/stats').catch(() => ({ data: { totalUsers: 0, totalJobs: 0, totalApplications: 0 } })),
        axios.get('/api/admin/users').catch(() => ({ data: [] })),
        axios.get('/api/admin/jobs').catch(() => ({ data: [] }))
      ]);
      setStats(s.data); setUsers(u.data); setJobs(j.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Delete this user?')) {
      try { await axios.delete(`/api/admin/users/${id}`); setUsers(users.filter(u => u._id !== id)); } catch (e) {}
    }
  };

  const handleJobStatus = async (id, status) => {
    try { await axios.put(`/api/admin/jobs/${id}/status`, { status }); setJobs(jobs.map(j => j._id === id ? {...j, status} : j)); } catch (e) {}
  };

  const handleDeleteJob = async (id) => {
    if (window.confirm('Delete this job?')) {
      try { await axios.delete(`/api/admin/jobs/${id}`); setJobs(jobs.filter(j => j._id !== id)); } catch (e) {}
    }
  };

  if (loading) return <div className="loading-text">Loading Admin Panel...</div>;

  return (
    <div className="admin-panel">
      <div className="admin-panel-banner">
        <div className="admin-banner-icon"><FaShieldAlt /></div>
        <div className="admin-banner-text"><h1>Admin Control Panel</h1><p>System administration & oversight</p></div>
        <div className="admin-banner-tag">ADMIN</div>
      </div>
      <div className="admin-tabs">
        <button className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}><FaChartBar style={{marginRight:'6px'}} /> Overview</button>
        <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}><FaUsers style={{marginRight:'6px'}} /> Users ({users.length})</button>
        <button className={`admin-tab ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}><FaBriefcase style={{marginRight:'6px'}} /> Jobs ({jobs.length})</button>
      </div>
      <div className="admin-content">
        {activeTab === 'overview' && (
          <div className="admin-stats-row">
            <div className="admin-stat-card admin-stat-purple"><FaUsers className="admin-stat-icon" /><div><h3>Total Users</h3><div className="admin-stat-value">{stats.totalUsers || users.length}</div></div></div>
            <div className="admin-stat-card admin-stat-amber"><FaBriefcase className="admin-stat-icon" /><div><h3>Total Jobs</h3><div className="admin-stat-value">{stats.totalJobs || jobs.length}</div></div></div>
            <div className="admin-stat-card admin-stat-blue"><FaChartBar className="admin-stat-icon" /><div><h3>Applications</h3><div className="admin-stat-value">{stats.totalApplications || 0}</div></div></div>
          </div>
        )}
        {activeTab === 'users' && (
          <div className="table-container">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Company</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><span className={`role-badge role-badge-${u.role}`}>{u.role}</span></td><td>{u.company || '-'}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>{u.role !== 'admin' && <button className="btn-delete" onClick={() => handleDeleteUser(u._id)}><FaTrash /> Delete</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'jobs' && (
          <div className="table-container">
            <table className="admin-table">
              <thead><tr><th>Title</th><th>Company</th><th>Status</th><th>Posted</th><th>Actions</th></tr></thead>
              <tbody>
                {jobs.map(j => (
                  <tr key={j._id}><td>{j.title}</td><td>{j.company}</td><td><span className={`status-badge status-${j.status || 'active'}`}>{j.status || 'active'}</span></td><td>{new Date(j.createdAt).toLocaleDateString()}</td>
                    <td><div className="action-btns-row">
                      {j.status === 'pending' && <><button className="btn-approve" onClick={() => handleJobStatus(j._id, 'active')}><FaCheck /></button><button className="btn-reject-sm" onClick={() => handleJobStatus(j._id, 'rejected')}><FaTimes /></button></>}
                      <button className="btn-delete" onClick={() => handleDeleteJob(j._id)}><FaTrash /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
