# 🚀 SkillSync — College DBMS Hackathon Team Formation Platform

A complete, full-stack college DBMS project designed for automated hackathon team formation, skill gap analysis, and candidate complementarity scoring.

---

## 📁 Project Architecture & Clean Folder Structure

The project has been organized into modular directories:

```
skillsync/
├── frontend/                   # React + Vite + Tailwind CSS Application
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, Modals, Cards, Badges)
│   │   ├── context/            # React Context (AppContext, AuthContext, State management)
│   │   ├── data/               # Presentation mock fallbacks
│   │   ├── pages/              # App pages (Dashboard, FindTeammates, Hackathons, Chat, etc.)
│   │   └── services/           # Backend API integration (api.js, authService.js, databaseService.js)
│   ├── index.html              # HTML5 entry template
│   ├── vite.config.js          # Vite bundler configuration
│   ├── tailwind.config.js      # Custom theme styling & colors
│   └── package.json            # Frontend dependencies and build scripts
│
├── backend/                    # Node.js + Express.js REST API Server
│   ├── config/
│   │   └── db.js               # MySQL2 connection pool with auto-reconnect & promise support
│   ├── controllers/            # Business logic & DBMS query controllers
│   │   ├── authController.js       # Login, Signup, Password hashing (bcrypt)
│   │   ├── hackathonController.js  # Hackathon CRUD, filtering & bookmarking
│   │   ├── teamController.js       # Team formation, coverage scoring & invitations
│   │   ├── studentController.js    # Student profiles & skill complementarity scoring
│   │   ├── skillController.js      # Master skills dictionary catalog
│   │   └── chatController.js       # Real-time team messaging persistence
│   ├── routes/                 # Express API router definitions
│   │   ├── authRoutes.js
│   │   ├── hackathonRoutes.js
│   │   ├── teamRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── skillRoutes.js
│   │   └── chatRoutes.js
│   ├── server.js               # Express application entry point (Port 5001)
│   ├── package.json            # Backend dependencies (express, mysql2, bcryptjs, dotenv, cors)
│   └── .env                    # Local environment variables (Port & MySQL credentials)
│
├── database/                   # Relational Database Management System (MySQL)
│   ├── schema.sql              # Relational DDL definitions, tables, foreign keys & indexes
│   ├── seed.sql                # Complete initial college dataset (Hackathons, Students, Teams)
│   ├── initDb.js               # Automated 1-step DB setup script (runs schema + seed)
│   └── legacy_supabase_schema.sql  # Historical schema reference
│
├── .gitignore                  # Git ignore rules (node_modules, .env, dist, .DS_Store)
├── .env                        # Root environment configuration
├── .env.example                # Template for environment configuration
├── package.json                # Project root workspace orchestrator & concurrent runners
└── README.md                   # Full documentation & setup guide
```

---

## 🗄️ Relational Database Schema (ER Model)

The database schema directly implements the normalized relational model:

1. **`ADMIN_FACULTY`**: Administrators/faculty managing hackathons and platform policies (`Admin_ID`, `Admin_Name`, `Email`, `Password_Hash`, `Department`).
2. **`HACKATHON`**: Hackathon events created by admins (`Hack_ID`, `Hack_Name`, `Start_Date`, `End_Date`, `Max_Team_Size`, `Status`, `Admin_ID [FK]`).
3. **`STUDENT`**: Registered students with authentication credentials (`Stu_ID`, `Stu_Name`, `Email`, `Password_Hash`, `Department`, `Year`, `Availability_Status`).
4. **`SKILLS_DICTIONARY`**: Master standardized catalog of skills categorized by domain (`Skill_ID`, `Skill_Name`, `Skill_Category`, `Skill_Description`).
5. **`STUDENT_SKILLS`**: M:N associative entity mapping student proficiencies (`Stu_ID [FK]`, `Skill_ID [FK]`, `Proficiency_Level`).
6. **`TEAM`**: Hackathon teams created by students (`Team_ID`, `Team_Name`, `Description`, `Status`, `Hack_ID [FK]`, `Created_By [FK]`).
7. **`TEAM_MEMBERS`**: M:N team membership with specific roles and status (`Team_ID [FK]`, `Stu_ID [FK]`, `Role`, `Membership_Status`).
8. **`TEAM_REQUIREMENTS`**: Skill requirements and target competency for team slots (`Team_ID [FK]`, `Skill_ID [FK]`, `Required_Level`, `Priority`).
9. **`SAVED_HACKATHONS`**: Student saved bookmarks (`Stu_ID [FK]`, `Hack_ID [FK]`).
10. **`TEAM_MESSAGES`**: Persistent team collaboration chat history (`Message_ID`, `Team_ID [FK]`, `Sender_ID [FK]`, `Message_Text`, `Sent_At`).

---

## ⚡ Prerequisites

Ensure the following are installed on your machine:
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **MySQL Server** (v8.0+ or MySQL 26+)

---

## 🛠️ Quick Setup & Installation

### 1. Clone & Install Dependencies
From the project root:
```bash
# Install root orchestrator and all dependencies for frontend & backend
npm run install:all
```

### 2. Configure Environment (`.env`)
Ensure MySQL server is running locally (default: `127.0.0.1:3306`, user: `root`).
Verify `.env` in the root and in `backend/`:
```env
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=skillsync_db
```

### 3. Initialize the Database
Run the automated initialization script:
```bash
npm run db:init
```
This automatically:
- Creates the `skillsync_db` database if not present.
- Executes `database/schema.sql` (creating all 10 tables, constraints, and indexes).
- Executes `database/seed.sql` (populating initial hackathons, students, skills, and Team Nova).

---

## 🚀 Running the Project

You can run both frontend and backend concurrently from the root directory:

```bash
npm run dev
```

* **Frontend**: `http://localhost:5173`
* **Backend API**: `http://localhost:5001`
* **Health Check**: `http://localhost:5001/api/health`

### Individual Service Commands
If you prefer running the services in separate terminals:
```bash
# Start backend server only
npm run server

# Start frontend client only
npm run client
```

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|---|---|---|
| **Student (Demo Leader)** | `AARAVMEHTA@GMAIL.COM` | `SYNC@1234` |
| **Faculty / Admin** | `PRIYA.SHARMA@CAMPUS.EDU` | `ADMIN@2026` |

---

## 📡 Key REST API Endpoints

- `POST /api/auth/login` — Student authentication & session token
- `POST /api/auth/signup` — Student registration with bcrypt hash
- `GET  /api/hackathons` — List hackathons with status/search filters
- `GET  /api/hackathons/:id` — Hackathon details & registered teams
- `POST /api/hackathons/:id/save` — Toggle bookmarking
- `GET  /api/teams` — List teams with live member counts & coverage
- `GET  /api/teams/:id` — Team details with dynamic skill gap analysis
- `POST /api/teams` — Create a new team
- `POST /api/teams/:id/invite` — Invite student to join team
- `POST /api/teams/:id/members/:stuId/respond` — Accept / decline invitation
- `GET  /api/students` — Candidate pool with complementarity match scoring
- `GET  /api/skills` — Master skills catalog
- `GET  /api/chat/:teamId` — Team chat history
- `POST /api/chat/:teamId` — Send a chat message
