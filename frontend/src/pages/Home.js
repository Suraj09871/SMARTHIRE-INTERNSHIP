import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaUserPlus, FaCloudUploadAlt, FaCheckCircle, FaMapMarkerAlt, FaClock, FaMoneyBillWave } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get('/api/jobs');
        // Get up to 6 jobs for featured section
        setFeaturedJobs(res.data.slice(0, 6));
      } catch (err) {
        console.error('Error fetching jobs:', err);
      }
    };
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchTerm)}`);
    } else {
      navigate('/jobs');
    }
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Find Your Dream Job Today</h1>
          <p>Connect with top employers and discover opportunities that match your skills.</p>
          
          <form className="hero-search" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Job title, keywords, or company..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit"><FaSearch /> Search</button>
          </form>

          <div className="stats">
            <div className="stat-item">
              <h3>1,000+</h3>
              <p>Active Jobs</p>
            </div>
            <div className="stat-item">
              <h3>500+</h3>
              <p>Companies</p>
            </div>
            <div className="stat-item">
              <h3>10,000+</h3>
              <p>Candidates Hired</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="featured-jobs">
        <h2 className="section-title">Featured Jobs</h2>
        <div className="jobs-grid">
          {featuredJobs.length > 0 ? (
            featuredJobs.map(job => (
              <div key={job._id} className="job-card" onClick={() => navigate('/jobs')}>
                <div className="job-card-header">
                  <div>
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-company">{job.company}</p>
                  </div>
                  <span className={`job-type-badge ${job.type.toLowerCase()}`}>{job.type}</span>
                </div>
                
                <div className="job-details-mini">
                  <span><FaMapMarkerAlt /> {job.location}</span>
                  {job.salary && <span><FaMoneyBillWave /> {job.salary}</span>}
                </div>

                <div className="job-tags">
                  {job.skills && job.skills.slice(0, 3).map((skill, index) => (
                    <span key={index} className="job-tag">{skill}</span>
                  ))}
                  {job.skills && job.skills.length > 3 && (
                    <span className="job-tag">+{job.skills.length - 3}</span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="loading-text">Loading latest jobs...</p>
          )}
        </div>
        <div className="view-all-container">
          <Link to="/jobs" className="btn-view-all">View All Jobs</Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          <div className="step-card">
            <div className="step-icon"><FaUserPlus /></div>
            <h3>Create Account</h3>
            <p>Sign up as a candidate to get started on your job search journey.</p>
          </div>
          <div className="step-card">
            <div className="step-icon"><FaCloudUploadAlt /></div>
            <h3>Upload Resume</h3>
            <p>Use our AI resume parser to automatically extract your skills and experience.</p>
          </div>
          <div className="step-card">
            <div className="step-icon"><FaCheckCircle /></div>
            <h3>Get Hired</h3>
            <p>Apply to matched jobs with one click and get hired by top companies.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <h2>Ready to Start Your Career?</h2>
        <p>Join thousands of professionals who have found their dream jobs.</p>
        <Link to="/register" className="btn-cta">Create an Account</Link>
      </section>
    </div>
  );
};

export default Home;
