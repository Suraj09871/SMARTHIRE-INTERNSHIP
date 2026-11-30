const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Job = require('./models/Job');

const sampleJobs = [
  {
    title: 'Full Stack Developer',
    company: 'TechCorp Solutions',
    location: 'Bangalore (Hybrid)',
    type: 'Full-time',
    salary: '₹8,00,000 - ₹14,00,000 / yr',
    description: 'We are seeking an experienced Full Stack Developer to build and scale web applications. You will collaborate with cross-functional teams to design, develop, and maintain performant full-stack systems.',
    requirements: [
      "Bachelor's degree in Computer Science or related field",
      '2+ years of experience with React, Node.js, and Express',
      'Proficiency in MongoDB and RESTful APIs',
      'Experience with version control (Git) and CI/CD pipelines'
    ],
    skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'REST API'],
    status: 'active'
  },
  {
    title: 'Frontend React Developer',
    company: 'InnovateLabs',
    location: 'Remote',
    type: 'Full-time',
    salary: '₹6,00,000 - ₹11,00,000 / yr',
    description: 'InnovateLabs is looking for a creative and detail-oriented Frontend Developer to craft beautiful, responsive user experiences. You will convert design mockups into reusable, efficient React components.',
    requirements: [
      'Strong knowledge of HTML5, CSS3, modern JavaScript (ES6+)',
      'Hands-on experience with React.js and state management',
      'Understanding of responsive design and cross-browser compatibility',
      'Familiarity with Tailwind CSS or modern CSS frameworks'
    ],
    skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Redux', 'Git'],
    status: 'active'
  },
  {
    title: 'Software Engineer Intern',
    company: 'CloudScale Technologies',
    location: 'Pune / Remote',
    type: 'Internship',
    salary: '₹25,000 - ₹35,000 / month',
    description: 'Kickstart your career with CloudScale! As a Software Engineer Intern, you will work directly with senior engineers on real-world cloud applications, learning industry best practices along the way.',
    requirements: [
      'Currently pursuing or recently graduated with CS/IT degree',
      'Basic understanding of web technologies and databases',
      'Strong problem-solving skills and eagerness to learn',
      'Good communication and teamwork skills'
    ],
    skills: ['Python', 'Node.js', 'SQL', 'Git', 'Problem Solving'],
    status: 'active'
  }
];

const seedJobs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding jobs...');

    // Find or create a sample employer/recruiter
    let employer = await User.findOne({ email: 'recruiter@techcorp.com' });
    if (!employer) {
      employer = new User({
        name: 'TechCorp Recruiter',
        email: 'recruiter@techcorp.com',
        password: 'recruiter123',
        role: 'employer',
        company: 'TechCorp Solutions',
        phone: '9876543210'
      });
      await employer.save();
      console.log('Created sample recruiter account: recruiter@techcorp.com / recruiter123');
    }

    // Insert sample jobs
    let count = 0;
    for (const jobData of sampleJobs) {
      const existingJob = await Job.findOne({ title: jobData.title, company: jobData.company });
      if (!existingJob) {
        const job = new Job({
          ...jobData,
          postedBy: employer._id
        });
        await job.save();
        console.log(`Added job: ${job.title} at ${job.company}`);
        count++;
      } else {
        console.log(`Job already exists: ${jobData.title} at ${jobData.company}`);
      }
    }

    console.log(`\nSuccessfully processed jobs! Added ${count} new jobs.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding jobs:', error.message);
    process.exit(1);
  }
};

seedJobs();
