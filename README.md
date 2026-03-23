# 🤝 Campus Saathi — Smart SDG-Based Campus Governance & Support System

[![SDG 4](https://img.shields.io/badge/SDG%204-Quality%20Education-c5192d)](https://sdgs.un.org/goals/goal4)
[![SDG 10](https://img.shields.io/badge/SDG%2010-Reduced%20Inequality-dd1367)](https://sdgs.un.org/goals/goal10)
[![SDG 16](https://img.shields.io/badge/SDG%2016-Peace%20%26%20Justice-00689d)](https://sdgs.un.org/goals/goal16)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue)](https://mysql.com)

**Campus Saathi** is a full-stack web application that empowers students to report issues, suggest improvements, vote on campus policies, and donate resources — aligned with UN Sustainable Development Goals 4, 10, and 16.

---

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Guide](#setup-guide)
- [Run Locally](#run-locally)
- [Demo Credentials](#demo-credentials)

---

## ✨ Features

### 🎓 Student Portal
| Feature | Description |
|---------|-------------|
| Registration & Login | JWT-secured accounts with course & roll number |
| Classroom Issues | Report broken fans, projectors, cleanliness (with image upload) |
| Teacher Complaints | Confidential with anonymous submission option |
| Transport Issues | Bus delays, overcrowding, safety reports |
| Fee Concerns | Installment requests, payment difficulty |
| Suggestions | Propose new campus rules & policies |
| Voting | Support/Oppose on admin-approved suggestions |
| Donations | List & browse books, clothes, study materials |
| Notifications | Receive real-time messages from admin |

### 🛡️ Admin & Teacher Panels
| Feature | Description |
|---------|-------------|
| Analytics | Chart.js charts — complaints by status & category |
| Complaint Management | Filter, view, and update status with remarks |
| Suggestion Review | Approve/reject suggestions → opens for voting |
| Donation Monitor | View all listings, update fulfilment status |
| Broadcast Notifications | Send messages to all students or targeted individual |
| Faculty Dashboard | Dedicated portal for teachers to manage academic issues |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (Custom), JavaScript ES6+, Bootstrap 5 |
| Charts | Chart.js 4 |
| Icons | Font Awesome 6 |
| Backend | Node.js + Express.js |
| Database | MySQL 8.0+ (mysql2/promise) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| File Upload | Multer |
| Validation | express-validator |

---

## 📁 Project Structure

```
campus-saathi/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── package.json
│   ├── .env.example           # Environment variables template
│   ├── config/
│   │   └── db.js              # MySQL connection pool
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   └── admin.js           # Admin role check
│   ├── routes/
│   │   ├── authRoutes.js      # Register, Login, Admin Login, Teacher Login
│   │   ├── complaintRoutes.js # Complaint CRUD + image upload
│   │   ├── suggestionRoutes.js# Suggestion CRUD + approve
│   │   ├── voteRoutes.js      # Cast & retrieve votes
│   │   ├── donationRoutes.js  # Donation listings
│   │   └── notificationRoutes.js # Send & read notifications
│   └── uploads/               # Uploaded complaint images
├── frontend/
│   ├── index.html             # Landing page
│   ├── login.html             # Student login
│   ├── register.html          # Student registration
│   ├── student-dashboard.html # Student dashboard
│   ├── complaints.html        # Report issues (4 tabs)
│   ├── suggestions.html       # Submit suggestions
│   ├── voting.html            # Vote on suggestions
│   ├── donations.html         # Donate items
│   ├── notifications.html     # Notification inbox
│   ├── admin/
│   │   ├── admin-login.html
│   │   ├── admin-dashboard.html  # Charts & analytics
│   │   ├── admin-complaints.html
│   │   ├── admin-donations.html
│   │   └── admin-notifications.html
│   └── teacher/
        ├── teacher-login.html
        ├── teacher-dashboard.html
        ├── teacher-complaints.html
        ├── teacher-notifications.html
        └── teacher-suggestions.html
```

---

## 🚀 Setup Guide

### Step 1 — Clone the Repository
```bash
git clone https://github.com/your-username/campus-saathi.git
cd campus-saathi
```

### Step 2 — Database Setup
1. Open your MySQL terminal or workbench.
2. Run the following command to create the database and tables:
```sql
CREATE DATABASE campus_saathi;
USE campus_saathi;
SOURCE /path/to/campus-saathi/database/schema.sql;
```
This creates the `campus_saathi` database with all tables and sample seed data.

### Step 3 — Environment Configuration
1. Go to the `backend` folder.
2. Copy `.env.example` to `.env`.
3. Update the credentials:
```env
DB_NAME=campus_saathi
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_secret_key
```

### Step 4 — Install Backend Dependencies
```bash
cd backend
npm install
```

---

## ▶️ Run Locally

### Start the Backend Server
```bash
cd backend
npm start
```
You should see:
```
╔══════════════════════════════════════════════════════╗
║   Campus Saathi - Smart Campus Governance            ║
║   Server running at http://localhost:5000            ║
║   SDG 4 | SDG 10 | SDG 16                           ║
╚══════════════════════════════════════════════════════╝
[DB] MySQL connected successfully to: campus_saathi
```

### Open the App
Open your browser and go to: `http://localhost:5000`

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Student** | `arjun@student.edu` | `student123` |
| **Teacher** | `suresh@teacher.edu` | `teacher123` |
| **Admin** | `admin@campus.edu` | `admin123` |


## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/api/auth/register` | Student registration |
| POST | `/api/auth/login` | Student login |
| POST | `/api/auth/admin-login` | Admin login |
| GET | `/api/auth/me` | Get current user profile |

### Complaints
| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/complaints` | Student | Submit complaint (multipart/form-data) |
| GET | `/api/complaints/my` | Student | My complaints |
| GET | `/api/complaints` | Admin | All complaints (filter: category, status) |
| PUT | `/api/complaints/:id/status` | Admin | Update status |
| GET | `/api/complaints/stats` | Admin | Dashboard statistics |

### Suggestions
| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/suggestions` | Student | Create suggestion |
| GET | `/api/suggestions` | Student | Approved suggestions (for voting) |
| GET | `/api/suggestions/my` | Student | My suggestions |
| GET | `/api/suggestions/all` | Admin | All suggestions |
| PUT | `/api/suggestions/:id/approve` | Admin | Approve for voting |
| PUT | `/api/suggestions/:id/reject` | Admin | Reject |

### Votes
| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/votes` | Student | Cast or change vote |
| GET | `/api/votes/:suggestionId` | Student | Get vote counts |

### Donations
| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/donations` | Student | List item for donation |
| GET | `/api/donations/list` | Student | Browse available items |
| GET | `/api/donations` | Admin | All donation submissions |
| PUT | `/api/donations/:id/status` | Admin | Update status |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| POST | `/api/notifications` | Admin | Send notification (broadcast/targeted) |
| GET | `/api/notifications` | Student | My notifications |
| GET | `/api/notifications/unread-count` | Student | Unread count badge |
| PUT | `/api/notifications/:id/read` | Student | Mark as read |
| PUT | `/api/notifications/mark-all-read` | Student | Mark all as read |

---

## 🌐 Deploy to Production

### Option A — Deploy to Railway (Recommended for beginners)

1. Push project to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add a **MySQL** plugin from Railway dashboard
4. Set environment variables in Railway settings:
   ```
   DB_HOST=<railway-mysql-host>
   DB_PORT=<railway-mysql-port>
   DB_USER=<railway-mysql-user>
   DB_PASSWORD=<railway-mysql-password>
   DB_NAME=campus_saathi
   JWT_SECRET=<strong-random-secret>
   ```
5. Set start command: `node backend/server.js`
6. Import schema.sql via Railway's MySQL console

### Option B — Deploy to Render

1. Push to GitHub
2. Create a **Web Service** on [render.com](https://render.com)
3. Build command: `cd backend && npm install`
4. Start command: `node backend/server.js`
5. Add environment variables (same as above)
6. Create a **MySQL** database on PlanetScale or Aiven

### Option C — VPS / DigitalOcean

```bash
# On server
git clone <your-repo>
cd campus-saathi/backend
npm install
cp .env.example .env
nano .env          # Set production values
npm install pm2 -g
pm2 start server.js --name "campus-gov"
pm2 save
pm2 startup
```

Use **Nginx** as reverse proxy on port 80 → 5000.

---

## 🔧 Development Tips

### Hot Reload (auto-restart on file changes)
```bash
cd backend
npm run dev   # Uses nodemon
```

### Reset Database
```bash
mysql -u root -p < database/schema.sql
```

### Check Server Health
```
GET http://localhost:5000/api/health
```

---

## 📊 Database Schema Summary

```
students     → id, name, email, password, course, roll_number
admins       → id, name, email, password, role
complaints   → id, student_id*, title, category, description, image_path, is_anonymous, status, admin_remark
suggestions  → id, student_id*, title, description, category, status, approved_by*
votes        → id, suggestion_id*, student_id*, vote_type  [UNIQUE per student per suggestion]
donations    → id, student_id*, item_name, item_category, description, contact info, status
notifications→ id, student_id*, sent_by*, title, message, type, is_broadcast, is_read
```
(\* = foreign key)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "Add your feature"`
4. Push and create a Pull Request

---

## 📄 License

MIT License — free to use, modify, and distribute for educational purposes.

---

## 🙏 Acknowledgements

- [United Nations SDGs](https://sdgs.un.org) — for the SDG framework
- [Bootstrap 5](https://getbootstrap.com) — UI components
- [Chart.js](https://chartjs.org) — Data visualization
- [Font Awesome](https://fontawesome.com) — Icons
