import React, { useState, useContext } from 'react';
import axios from 'axios';
import { FaCloudUploadAlt, FaFileAlt, FaUser, FaEnvelope, FaPhone, FaCode, FaGraduationCap } from 'react-icons/fa';
import { AuthContext } from '../App';
import './ResumeParse.css';

const ResumeParse = () => {
  const { user } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState('');
  const [matchedJobs, setMatchedJobs] = useState([]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && f.type === 'application/pdf') { setFile(f); setError(''); }
    else { setError('Please select a PDF file.'); setFile(null); }
  };

  const handleUpload = async () => {
    if (!file) { setError('Please select a file first.'); return; }
    setParsing(true); setError(''); setParsedData(null);
    try {
      const fd = new FormData(); fd.append('resume', file);
      const res = await axios.post('/api/resume/parse', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setParsedData(res.data);
      if (res.data.skills?.length > 0) {
        await axios.put('/api/auth/profile', { skills: res.data.skills, phone: res.data.personalInfo.phone || user.phone, resume: res.data.filePath });
      }
      try { const m = await axios.get('/api/resume/match'); setMatchedJobs(m.data); } catch(e) {}
    } catch (err) { setError(err.response?.data?.message || 'Failed to parse resume.'); }
    finally { setParsing(false); }
  };

  return (
    <div className="resume-page">
      <div className="resume-header"><h1>Resume Parser</h1><p>Upload your resume and let our AI extract your information</p></div>
      <div className="resume-upload-section">
        <div className="upload-area">
          <FaCloudUploadAlt className="upload-icon" /><h3>Upload Your Resume</h3><p>Click to select a PDF file</p>
          <input type="file" accept=".pdf" onChange={handleFileChange} id="resume-file" />
          <label htmlFor="resume-file" className="upload-label">{file ? file.name : 'Choose PDF File'}</label>
        </div>
        <button className="btn-parse" onClick={handleUpload} disabled={!file || parsing}>{parsing ? 'Parsing...' : 'Parse Resume'}</button>
        {error && <div className="error-msg" style={{marginTop:'1rem'}}>{error}</div>}
      </div>
      {parsedData && (
        <div className="parsed-results">
          <h2>Parsed Information</h2>
          <div className="parsed-grid">
            <div className="parsed-card"><FaUser className="parsed-icon" /><div><label>Name</label><p>{parsedData.personalInfo?.name || 'N/A'}</p></div></div>
            <div className="parsed-card"><FaEnvelope className="parsed-icon" /><div><label>Email</label><p>{parsedData.personalInfo?.email || 'N/A'}</p></div></div>
            <div className="parsed-card"><FaPhone className="parsed-icon" /><div><label>Phone</label><p>{parsedData.personalInfo?.phone || 'N/A'}</p></div></div>
          </div>
          {parsedData.skills?.length > 0 && <div className="parsed-section"><h3><FaCode style={{marginRight:'8px'}} /> Skills</h3><div className="skill-tags">{parsedData.skills.map((s,i) => <span key={i} className="skill-tag">{s}</span>)}</div></div>}
          {parsedData.education?.length > 0 && <div className="parsed-section"><h3><FaGraduationCap style={{marginRight:'8px'}} /> Education</h3><ul className="education-list">{parsedData.education.map((e,i) => <li key={i}>{e}</li>)}</ul></div>}
          {matchedJobs.length > 0 && <div className="parsed-section"><h3><FaFileAlt style={{marginRight:'8px'}} /> Matched Jobs ({matchedJobs.length})</h3><div className="matched-jobs-list">{matchedJobs.map(j => <div key={j._id} className="matched-job-card"><h4>{j.title}</h4><p>{j.company} - {j.location}</p></div>)}</div></div>}
        </div>
      )}
    </div>
  );
};

export default ResumeParse;
