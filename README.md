# 🚀 SmartHire - Full Stack Job Portal & Hiring Platform

SmartHire is a full-stack web application designed for modern recruitment and job searching. It features role-based access control for **Candidates**, **Recruiters/Employers**, and **Administrators**, along with an AI-powered resume parser and matching engine.

---

## ✨ Features

### 👤 Role-Based Access Control
- **Candidate:**
  - Browse and filter job listings by title, company, and location.
  - Apply to jobs with one click.
  - Upload PDF resumes and view automatic skill extraction and job matching.
  - View and edit candidate profile information (name, phone, skills, bio).
  - Track submitted applications and application statuses.

- **Recruiter / Employer:**
  - Post and manage job listings.
  - View applications received for posted jobs.
  - Review candidate details, skills, and resumes.
  - Accept or reject job applications.
  - Dedicated amber-themed dashboard for recruiter operations.

- **Administrator:**
  - Comprehensive admin dashboard with traffic, user, and job analytics.
  - View, manage, and delete users and jobs.
  - Dedicated purple-themed admin interface and glassmorphic admin login portal.

---

## 🛠️ Tech Stack

- **Frontend:** React.js, React Router, React Icons, Axios, CSS3 (Custom Responsive Styling)
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), Bcrypt.js, Multer, PDF-Parse
- **Database:** MongoDB Atlas (Mongoose ODM)

---

## 📁 Project Structure

```
c:\internship 6th sem\
├── backend/
│   ├── config/          # MongoDB database connection
│   ├── middleware/      # JWT authentication & role authorization
│   ├── models/          # User, Job, Application schemas
│   ├── routes/          # Auth, Jobs, Applications, Admin, Resume routes
│   ├── uploads/         # Uploaded resumes
│   ├── .env.example     # Environment variable template
│   ├── package.json     # Backend dependencies & scripts
│   ├── seed-admin.js    # Seed script for initial admin account
│   ├── seed-jobs.js     # Seed script for sample jobs & recruiter
│   └── server.js        # Express server entry point
│
├── frontend/
│   ├── public/          # HTML template and static assets
│   ├── src/
│   │   ├── components/  # Navbar, role badges, protected routes
│   │   ├── pages/       # Home, Jobs, Dashboard, AdminPanel, Profile, Auth, etc.
│   │   ├── App.js       # App router and AuthContext
│   │   └── index.js     # React root
│   └── package.json     # Frontend dependencies & scripts
│
├── .gitignore           # Git ignore rules
└── README.md            # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account or local MongoDB instance

---

### 1. Clone the Repository
```bash
git clone https://github.com/Suraj09871/SMARTHIRE-INTERNSHIP.git
cd SMARTHIRE-INTERNSHIP
```

---

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder (or copy from `.env.example`):
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

Seed initial admin and sample jobs:
```bash
node seed-admin.js
node seed-jobs.js
```

Start the backend server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

---

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm start
```
Frontend runs at `http://localhost:3000`.

---

## 🔑 Default Accounts

- **Admin Account:**
  - Email: `admin@hireprep.com`
  - Password: `admin123`
  - Portal: `http://localhost:3000/admin-login`

- **Sample Recruiter Account:**
  - Email: `recruiter@techcorp.com`
  - Password: `recruiter123`

- **Candidates:**
  - Create any new account via `http://localhost:3000/register` selecting role **Candidate**.

---

## 📄 License
This project was developed as part of an academic 6th semester internship.
