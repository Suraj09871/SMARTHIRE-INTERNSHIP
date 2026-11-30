import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FaMapMarkerAlt, FaMoneyBillWave, FaSearch, FaPaperPlane } from 'react-icons/fa';
import { AuthContext } from '../App';
import './Jobs.css';

const Jobs = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState('');
  const [filters, setFilters] = useState({ title: searchParams.get('search') || '', location: '', company: '' });

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filters.title) query.set('title', filters.title);
      if (filters.location) query.set('location', filters.location);
      if (filters.company) query.set('company', filters.company);
      const res = await axios.get(`/api/jobs?${query.toString()}`);
      setJobs(res.data);
      if (res.data.length > 0) {
        setSelectedJob(res.data[0]);
      } else {
        setSelectedJob(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    if (!user) { setApplyMsg('Please login to apply.'); return; }
    setApplying(true); setApplyMsg('');
    try {
      await axios.post('/api/applications', { job: jobId });
      setApplyMsg('Application submitted successfully!');
    } catch (err) {
      setApplyMsg(err.response?.data?.message || 'Failed to apply.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="jobs-page">
      <div className="jobs-header">
        <h1>Browse Jobs</h1>
        <p>Find the perfect opportunity for you</p>
      </div>

      <form className="jobs-filters" onSubmit={(e) => { e.preventDefault(); fetchJobs(); }}>
        <input
          type="text"
          placeholder="Job title or keywords"
          value={filters.title}
          onChange={(e) => setFilters({...filters, title: e.target.value})}
        />
        <input
          type="text"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({...filters, location: e.target.value})}
        />
        <input
          type="text"
          placeholder="Company"
          value={filters.company}
          onChange={(e) => setFilters({...filters, company: e.target.value})}
        />
        <button type="submit"><FaSearch /> Search</button>
      </form>

      {loading ? (
        <p className="loading-text">Loading jobs...</p>
      ) : jobs.length > 0 ? (
        <div className="jobs-list-container">
          <div className="jobs-list">
            {jobs.map(job => (
              <div
                key={job._id}
                className={`job-list-item ${selectedJob?._id === job._id ? 'selected' : ''}`}
                onClick={() => { setSelectedJob(job); setApplyMsg(''); }}
              >
                <h3>{job.title}</h3>
                <p className="job-company">{job.company}</p>
                <div className="job-meta">
                  <span><FaMapMarkerAlt /> {job.location}</span>
                  <span>{job.type}</span>
                </div>
                {job.salary && <span className="job-salary"><FaMoneyBillWave /> {job.salary}</span>}
              </div>
            ))}
          </div>

          {selectedJob && (
            <div className="job-detail-panel">
              <h2>{selectedJob.title}</h2>
              <p className="detail-company">{selectedJob.company}</p>
              <div className="detail-meta">
                <span><FaMapMarkerAlt /> {selectedJob.location}</span>
                <span>{selectedJob.type}</span>
                {selectedJob.salary && <span><FaMoneyBillWave /> {selectedJob.salary}</span>}
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p>{selectedJob.description}</p>
              </div>

              {selectedJob.requirements?.length > 0 && (
                <div className="detail-section">
                  <h3>Requirements</h3>
                  <ul>{selectedJob.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
                </div>
              )}

              {selectedJob.skills?.length > 0 && (
                <div className="detail-section">
                  <h3>Skills</h3>
                  <div className="detail-tags">
                    {selectedJob.skills.map((s, i) => <span key={i} className="detail-tag">{s}</span>)}
                  </div>
                </div>
              )}

              {/* Apply Action / Login Prompt */}
              {user && user.role === 'candidate' && (
                <button
                  className="btn-apply"
                  onClick={() => handleApply(selectedJob._id)}
                  disabled={applying || applyMsg === 'Application submitted successfully!'}
                >
                  <FaPaperPlane style={{marginRight: '8px'}} />
                  {applying ? 'Applying...' : applyMsg === 'Application submitted successfully!' ? 'Applied' : 'Apply Now'}
                </button>
              )}

              {!user && (
                <Link
                  to="/login"
                  className="btn-apply"
                  style={{ textDecoration: 'none', marginTop: '1.5rem' }}
                >
                  <FaPaperPlane style={{marginRight: '8px'}} /> Login to Apply
                </Link>
              )}

              {user && user.role !== 'candidate' && (
                <div style={{
                  marginTop: '1.5rem',
                  padding: '12px 16px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  textAlign: 'center',
                  color: '#64748b',
                  fontSize: '0.9rem'
                }}>
                  Logged in as <strong>{user.role}</strong>. Sign in as a candidate to apply.
                </div>
              )}

              {applyMsg && (
                <p className={`apply-msg ${applyMsg.includes('success') ? 'success' : 'error'}`}>
                  {applyMsg}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="no-jobs"><p>No jobs found.</p></div>
      )}
    </div>
  );
};

export default Jobs;
