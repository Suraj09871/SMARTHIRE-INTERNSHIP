const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const dir = 'uploads/';
    if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function(req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: function(req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  }
});

router.post('/upload', protect, upload.single('resume'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a file' });
  }
  res.json({ filePath: `/${req.file.path.replace(/\\/g, '/')}` });
});

router.post('/parse', protect, upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a PDF resume' });
  }

  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    const text = data.text;

    // Simple parsing logic
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const name = lines[0] || '';
    
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : '';
    
    const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    const phone = phoneMatch ? phoneMatch[0] : '';

    let skills = [];
    const skillsIndex = lines.findIndex(l => l.toLowerCase().includes('skills'));
    if (skillsIndex !== -1) {
      let i = skillsIndex + 1;
      while(i < lines.length && !lines[i].toLowerCase().includes('education') && !lines[i].toLowerCase().includes('experience')) {
        skills.push(...lines[i].split(/[,\n]/).map(s => s.trim()).filter(s => s));
        i++;
      }
    }

    let education = [];
    const eduIndex = lines.findIndex(l => l.toLowerCase().includes('education'));
    if (eduIndex !== -1) {
       let i = eduIndex + 1;
       while(i < lines.length && !lines[i].toLowerCase().includes('skills') && !lines[i].toLowerCase().includes('experience')) {
         education.push(lines[i]);
         i++;
       }
    }

    res.json({
      personalInfo: {
        name,
        email,
        phone
      },
      skills: [...new Set(skills)], // unique
      education: education.length > 0 ? education : [],
      filePath: `/${req.file.path.replace(/\\/g, '/')}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/match', protect, async (req, res) => {
  try {
    const userSkills = req.user.skills || [];
    if (userSkills.length === 0) {
      return res.json([]);
    }
    
    // Find jobs where at least one skill matches
    const jobs = await Job.find({ 
      status: 'active',
      skills: { $in: userSkills }
    }).populate('postedBy', 'name company');

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
