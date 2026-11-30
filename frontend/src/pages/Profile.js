import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FaUser, FaEnvelope, FaPhone, FaBuilding, FaCode, FaLock, FaEdit, FaSave, FaTimes, FaCheckCircle, FaCalendarAlt, FaShieldAlt } from 'react-icons/fa';
import { AuthContext } from '../App';
import './Profile.css';

const Profile = () => {
  const { user, setUser } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    skills: '',
    password: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/auth/me');
      setProfile(res.data);
      setFormData({
        name: res.data.name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        company: res.data.company || '',
        skills: res.data.skills ? res.data.skills.join(', ') : '',
        password: '',
      });
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(s => s) : [],
      };

      // Only send password if user entered one
      if (formData.password && formData.password.length >= 6) {
        updateData.password = formData.password;
      } else if (formData.password && formData.password.length > 0 && formData.password.length < 6) {
        setError('Password must be at least 6 characters.');
        setSaving(false);
        return;
      }

      const res = await axios.put('/api/auth/profile', updateData);
      setProfile(res.data);
      setFormData({
        ...formData,
        name: res.data.name,
        email: res.data.email,
        phone: res.data.phone || '',
        company: res.data.company || '',
        skills: res.data.skills ? res.data.skills.join(', ') : '',
        password: '',
      });

      // Update the global user context
      if (setUser) {
        setUser(res.data);
      }

      setSuccess('Profile updated successfully!');
      setIsEditing(false);

      // Clear success after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    // Reset form data to current profile
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        company: profile.company || '',
        skills: profile.skills ? profile.skills.join(', ') : '',
        password: '',
      });
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'profile-role-admin';
      case 'employer': return 'profile-role-employer';
      default: return 'profile-role-candidate';
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin': return <FaShieldAlt />;
      case 'employer': return <FaBuilding />;
      default: return <FaUser />;
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="profile-loading">
          <div className="profile-loading-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            <span className="profile-avatar-text">
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
            </span>
          </div>
          <div className="profile-header-info">
            <h1 className="profile-name">{profile?.name}</h1>
            <p className="profile-email-display">{profile?.email}</p>
            <span className={`profile-role-badge ${getRoleBadgeClass(profile?.role)}`}>
              {getRoleIcon(profile?.role)}
              <span style={{ marginLeft: '6px' }}>{profile?.role}</span>
            </span>
          </div>
          {!isEditing && (
            <button className="profile-edit-btn" onClick={() => setIsEditing(true)}>
              <FaEdit style={{ marginRight: '6px' }} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Messages */}
        {success && (
          <div className="profile-success-msg">
            <FaCheckCircle style={{ marginRight: '8px', flexShrink: 0 }} />
            {success}
          </div>
        )}
        {error && (
          <div className="profile-error-msg">
            {error}
          </div>
        )}

        {/* Profile Content */}
        {isEditing ? (
          /* Edit Mode */
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name">
                  <FaUser className="profile-field-icon" />
                  Full Name
                </label>
                <input
                  type="text"
                  id="profile-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">
                  <FaEnvelope className="profile-field-icon" />
                  Email Address
                </label>
                <input
                  type="email"
                  id="profile-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-phone">
                  <FaPhone className="profile-field-icon" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="profile-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                />
              </div>

              {(profile?.role === 'employer' || profile?.role === 'admin') && (
                <div className="profile-field">
                  <label htmlFor="profile-company">
                    <FaBuilding className="profile-field-icon" />
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="profile-company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Enter your company name"
                  />
                </div>
              )}

              <div className="profile-field profile-field-full">
                <label htmlFor="profile-skills">
                  <FaCode className="profile-field-icon" />
                  Skills
                </label>
                <input
                  type="text"
                  id="profile-skills"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="e.g. JavaScript, React, Node.js (comma separated)"
                />
                <span className="profile-field-hint">Separate skills with commas</span>
              </div>

              <div className="profile-field profile-field-full">
                <label htmlFor="profile-password">
                  <FaLock className="profile-field-icon" />
                  New Password
                </label>
                <input
                  type="password"
                  id="profile-password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Leave blank to keep current password"
                  minLength="6"
                />
                <span className="profile-field-hint">Minimum 6 characters. Leave blank to keep current password.</span>
              </div>
            </div>

            <div className="profile-form-actions">
              <button type="submit" className="profile-save-btn" disabled={saving}>
                {saving ? (
                  <>
                    <span className="profile-btn-spinner"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave style={{ marginRight: '6px' }} />
                    Save Changes
                  </>
                )}
              </button>
              <button type="button" className="profile-cancel-btn" onClick={handleCancel}>
                <FaTimes style={{ marginRight: '6px' }} />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          /* View Mode */
          <div className="profile-details">
            <div className="profile-details-grid">
              <div className="profile-detail-card">
                <div className="profile-detail-icon"><FaUser /></div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Full Name</span>
                  <span className="profile-detail-value">{profile?.name || '—'}</span>
                </div>
              </div>

              <div className="profile-detail-card">
                <div className="profile-detail-icon"><FaEnvelope /></div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Email Address</span>
                  <span className="profile-detail-value">{profile?.email || '—'}</span>
                </div>
              </div>

              <div className="profile-detail-card">
                <div className="profile-detail-icon"><FaPhone /></div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Phone Number</span>
                  <span className="profile-detail-value">{profile?.phone || 'Not provided'}</span>
                </div>
              </div>

              {(profile?.role === 'employer' || profile?.role === 'admin') && (
                <div className="profile-detail-card">
                  <div className="profile-detail-icon"><FaBuilding /></div>
                  <div className="profile-detail-content">
                    <span className="profile-detail-label">Company</span>
                    <span className="profile-detail-value">{profile?.company || 'Not provided'}</span>
                  </div>
                </div>
              )}

              <div className="profile-detail-card profile-detail-full">
                <div className="profile-detail-icon"><FaCode /></div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Skills</span>
                  {profile?.skills && profile.skills.length > 0 ? (
                    <div className="profile-skills-list">
                      {profile.skills.map((skill, index) => (
                        <span key={index} className="profile-skill-tag">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <span className="profile-detail-value profile-detail-empty">No skills added yet</span>
                  )}
                </div>
              </div>

              <div className="profile-detail-card">
                <div className="profile-detail-icon"><FaCalendarAlt /></div>
                <div className="profile-detail-content">
                  <span className="profile-detail-label">Member Since</span>
                  <span className="profile-detail-value">
                    {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    }) : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
