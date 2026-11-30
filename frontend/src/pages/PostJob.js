import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import './PostJob.css';

const PostJob = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', company: user?.company || '', location: '', type: 'Full-time', salary: '', description: '', requirements: '', skills: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      await axios.post('/api/jobs', { ...formData, requirements: formData.requirements.split(',').map(r => r.trim()).filter(r => r), skills: formData.skills.split(',').map(s => s.trim()).filter(s => s) });
      navigate('/dashboard');
    } catch (err) { setError(err.response?.data?.message || 'Failed to post job.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="post-job-container">
      <div className="post-job-card">
        <h2>Post a New Job</h2>
        <p className="post-job-subtitle">Fill in the details to create a job listing</p>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label>Job Title</label><input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Frontend Developer" required /></div>
            <div className="form-group"><label>Company</label><input type="text" name="company" value={formData.company} onChange={handleChange} placeholder="Company name" required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Location</label><input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. New Delhi" required /></div>
            <div className="form-group"><label>Job Type</label><select name="type" value={formData.type} onChange={handleChange}><option value="Full-time">Full-time</option><option value="Part-time">Part-time</option><option value="Internship">Internship</option><option value="Contract">Contract</option></select></div>
          </div>
          <div className="form-group"><label>Salary (Optional)</label><input type="text" name="salary" value={formData.salary} onChange={handleChange} placeholder="e.g. 5-8 LPA" /></div>
          <div className="form-group"><label>Job Description</label><textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe the role" rows="5" required /></div>
          <div className="form-group"><label>Requirements (comma separated)</label><input type="text" name="requirements" value={formData.requirements} onChange={handleChange} placeholder="e.g. 2+ years experience" /></div>
          <div className="form-group"><label>Skills (comma separated)</label><input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Node.js" /></div>
          <button type="submit" className="auth-btn" disabled={loading}>{loading ? 'Posting...' : 'Post Job'}</button>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
