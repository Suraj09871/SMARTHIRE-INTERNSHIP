import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaUser, FaBriefcase, FaFileAlt, FaShieldAlt, FaBuilding, FaUserGraduate, FaClock, FaCheckCircle, FaTimesCircle, FaEye } from 'react-icons/fa';
import { AuthContext } from '../App';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeJobId, setActiveJobId] = useState(null);
  const [jobApplications, setJobApplications] = useState([]);

  useEffect(() => { fetchDashboardData(); }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (user.role === 'candidate') {
        const res = await axios.get('/api/applications/my');
        setData(res.data);
      } else if (user.role === 'employer') {
        const res = await axios.get('/api/jobs');
        const myJobs = res.data.filter(job => job.postedBy && (job.postedBy._id === user._id || job.company === user.company));
        setData(myJobs);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchJobApplications = async (jobId) => {
    try {
      const res = await axios.get(`/api/applications/job/${jobId}`);
      setJobApplications(res.data);
      setActiveJobId(jobId);
    } catch (err) { console.error(err); }
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      await axios.put(`/api/applications/${appId}/status`, { status });
      setJobApplications(jobApplications.map(app => app._id === appId ? { ...app, status } : app));
    } catch (err) { console.error(err); }
  };

  const getBanner = () => {
    switch (user.role) {
      case 'admin': return { icon: <FaShieldAlt />, title: 'Admin Dashboard', subtitle: 'System administration and oversight', cls: 'dashboard-banner-admin', tag: 'Admin' };
      case 'employer': return { icon: <FaBuilding />, title: 'Recruiter Dashboard', subtitle: 'Manage job postings and review applicants', cls: 'dashboard-banner-employer', tag: 'Recruiter' };
      default: return { icon: <FaUserGraduate />, title: 'Candidate Dashboard', subtitle: 'Track applications and manage your career', cls: 'dashboard-banner-candidate', tag: 'Candidate' };
    }
  };

  const banner = getBanner();

  // Admin
  if (user.role === 'admin') {
    return (
      <div className="dashboard">
        <div className={`dashboard-banner ${banner.cls}`}>
          <div className="banner-icon">{banner.icon}</div>
          <div className="banner-text"><h1>{banner.title}</h1><p>{banner.subtitle}</p></div>
          <div className="banner-role-tag">{banner.tag}</div>
        </div>
        <div className="dashboard-welcome-card">
          <h2>Welcome, {user.name}!</h2>
          <p>You are logged in as an <strong>Administrator</strong>. Use the Admin Panel to manage users, jobs, and system settings.</p>
          <div className="dashboard-quick-links">
            <Link to="/admin" className="quick-link quick-link-admin"><FaShieldAlt /><span>Go to Admin Panel</span></Link>
            <Link to="/profile" className="quick-link quick-link-profile"><FaUser /><span>My Profile</span></Link>
            <Link to="/jobs" className="quick-link quick-link-jobs"><FaBriefcase /><span>Browse Jobs</span></Link>
          </div>
        </div>
      </div>
    );
  }

  // Candidate
  if (user.role === 'candidate') {
    const stats = { total: data.length, shortlisted: data.filter(a => a.status === 'shortlisted').length, underReview: data.filter(a => a.status === 'reviewed' || a.status === 'pending').length, rejected: data.filter(a => a.status === 'rejected').length };
    return (
      <div className="dashboard">
        <div className={`dashboard-banner ${banner.cls}`}>
          <div className="banner-icon">{banner.icon}</div>
          <div className="banner-text"><h1>Welcome, {user.name}!</h1><p>{banner.subtitle}</p></div>
          <div className="banner-role-tag">{banner.tag}</div>
        </div>
        <div className="stats-row">
          <div className="stat-card stat-card-blue"><div className="stat-icon"><FaFileAlt /></div><div><h3>Total Applied</h3><div className="stat-value">{stats.total}</div></div></div>
          <div className="stat-card stat-card-green"><div className="stat-icon"><FaCheckCircle /></div><div><h3>Shortlisted</h3><div className="stat-value">{stats.shortlisted}</div></div></div>
          <div className="stat-card stat-card-yellow"><div className="stat-icon"><FaClock /></div><div><h3>Under Review</h3><div className="stat-value">{stats.underReview}</div></div></div>
          <div className="stat-card stat-card-red"><div className="stat-icon"><FaTimesCircle /></div><div><h3>Rejected</h3><div className="stat-value">{stats.rejected}</div></div></div>
        </div>
        <div className="dashboard-quick-links">
          <Link to="/profile" className="quick-link quick-link-profile"><FaUser /><span>Edit Profile</span></Link>
          <Link to="/jobs" className="quick-link quick-link-jobs"><FaBriefcase /><span>Browse Jobs</span></Link>
          <Link to="/resume-parse" className="quick-link quick-link-resume"><FaFileAlt /><span>Parse Resume</span></Link>
        </div>
        <h2 className="section-heading">My Applications</h2>
        {loading ? <p className="loading-text">Loading...</p> : data.length > 0 ? (
          <div className="applications-list">
            {data.map(app => (
              <div key={app._id} className="application-card">
                <div className="app-info">
                  <h3>{app.job?.title || 'Unknown Job'}</h3>
                  <p className="app-company">{app.job?.company || 'Unknown'}</p>
                  <p className="app-date">Applied {new Date(app.appliedAt || app.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`status-badge status-${app.status}`}>{app.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state"><FaBriefcase className="empty-icon" /><p>No applications yet.</p><Link to="/jobs" className="empty-action-btn">Browse Jobs</Link></div>
        )}
      </div>
    );
  }

  // Employer
  if (user.role === 'employer') {
    return (
      <div className="dashboard">
        <div className={`dashboard-banner ${banner.cls}`}>
          <div className="banner-icon">{banner.icon}</div>
          <div className="banner-text"><h1>Welcome, {user.name}!</h1><p>{banner.subtitle}</p></div>
          <div className="banner-role-tag">{banner.tag}</div>
        </div>
        <div className="stats-row">
          <div className="stat-card stat-card-yellow"><div className="stat-icon"><FaBriefcase /></div><div><h3>Jobs Posted</h3><div className="stat-value">{data.length}</div></div></div>
          <div className="stat-card stat-card-green"><div className="stat-icon"><FaCheckCircle /></div><div><h3>Active Jobs</h3><div className="stat-value">{data.filter(j => j.status !== 'closed').length}</div></div></div>
        </div>
        <div className="dashboard-quick-links">
          <Link to="/profile" className="quick-link quick-link-profile"><FaUser /><span>Edit Profile</span></Link>
          <Link to="/post-job" className="quick-link quick-link-post"><FaBriefcase /><span>Post New Job</span></Link>
        </div>
        <div className="employer-content">
          <div className="jobs-section">
            <h2 className="section-heading">My Posted Jobs</h2>
            {loading ? <p className="loading-text">Loading...</p> : data.length > 0 ? (
              <div className="applications-list">
                {data.map(job => (
                  <div key={job._id} className={`application-card ${activeJobId === job._id ? 'active-card' : ''}`} onClick={() => fetchJobApplications(job._id)} style={{ cursor: 'pointer' }}>
                    <div className="app-info">
                      <h3>{job.title}</h3>
                      <p className="app-company">{job.company} &bull; {job.location}</p>
                      <p className="app-date">Posted {new Date(job.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button className="btn-view-apps"><FaEye style={{marginRight:'6px'}} /> View Applicants</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><FaBriefcase className="empty-icon" /><p>No jobs posted yet.</p><Link to="/post-job" className="empty-action-btn">Post Your First Job</Link></div>
            )}
          </div>
          {activeJobId && (
            <div className="applicants-section">
              <div className="applicants-header"><h2 className="section-heading">Applicants</h2><button className="btn-close" onClick={() => setActiveJobId(null)}>&times;</button></div>
              {jobApplications.length > 0 ? (
                <div className="applications-list">
                  {jobApplications.map(app => (
                    <div key={app._id} className="applicant-card">
                      <div className="applicant-info"><h4>{app.candidate?.name || 'Unknown'}</h4><p>{app.candidate?.email}</p><span className={`status-badge status-${app.status}`}>{app.status}</span></div>
                      {(app.status === 'pending' || app.status === 'reviewed') && (
                        <div className="action-btns">
                          <button className="btn-shortlist" onClick={() => updateApplicationStatus(app._id, 'shortlisted')}>Shortlist</button>
                          <button className="btn-reject" onClick={() => updateApplicationStatus(app._id, 'rejected')}>Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : <p className="no-applicants">No applications yet.</p>}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default Dashboard;
