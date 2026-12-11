# Jodify – Smart Employee & Project Management System

**Jodify** is a modern, responsive, full-stack enterprise SaaS web application engineered for IT companies and engineering organizations. It provides end-to-end employee operations, role-based dashboards, task workflows with drag-and-drop Kanban boards, real-time daily attendance punch-in/out, and project performance analytics.

---

## 🌟 Key Features

### 1. Role-Based Access Control (RBAC)
- **Admin**: Full organization management (users, departments, teams, projects, global tasks, leave approvals, activity audit logs, organization analytics).
- **Team Leader (TL)**: Project monitoring, team member oversight, task assignment with priority & deadlines, task review & approvals, team productivity reports.
- **Employee**: Assigned projects & tasks, drag-and-drop Kanban task status updates, work submission with threaded comments, one-click daily attendance punch-in/out, leave application & tracking, profile management.

### 2. Project & Task Management
- **Projects**: Planning, In Progress, On Hold, Completed states with progress calculation and team assignments.
- **Tasks**: Priority indicators (`Low`, `Medium`, `High`, `Urgent`), status columns (`Pending`, `In Progress`, `Review`, `Completed`), due dates, threaded comments, and Kanban drag-and-drop powered by `@hello-pangea/dnd`.

### 3. Attendance & Leave Workflows
- **Attendance**: Daily punch-in and punch-out with timestamp logging, automatic work duration computation, and monthly attendance history.
- **Leave Requests**: Sick, casual, annual, maternity, paternity, and unpaid leave applications with status tracking (`Pending`, `Approved`, `Rejected`) and management review.

### 4. Enterprise UI/UX
- Modern blue and white SaaS palette.
- Fully responsive sidebar and top navigation with notification badge and mobile drawer.
- Dark mode & Light mode toggle with state persistence.
- Recharts analytics (monthly task completion vs. total, attendance status distribution, team productivity).
- Reusable UI component library (Modals, Confirm Dialogs, Status Badges, Skeletons, DataTables).

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS, Lucide React, Recharts, `@hello-pangea/dnd`, React Hot Toast, Axios, React Router v6.
- **Backend**: Node.js, Express.js, PostgreSQL (`pg` driver with connection pooling), JWT (`jsonwebtoken`), bcryptjs password hashing.
- **Architecture**: Normalized relational database schema with triggers, indexed foreign keys, RESTful API controllers, and protected routes.

---

## 📁 Project Structure

```text
Jodify/
├── client/                     # React Frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/      # StatsCard, KPI widgets
│   │   │   ├── layout/         # DashboardLayout, Sidebar, Navbar, ProtectedRoute
│   │   │   └── ui/             # Modal, ConfirmDialog, StatusBadge, DataTable, LoadingSkeleton
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/
│   │   │   ├── admin/          # AdminDashboard, ManageUsers, ManageDepartments,
│   │   │   │                   # ManageTeams, ManageProjects, ManageTasks, ManageLeaves, ActivityLogs
│   │   │   ├── auth/           # LoginPage
│   │   │   ├── employee/       # EmpDashboard, EmpTasks, EmpProjects, EmpAttendance, EmpLeaves, EmpProfile
│   │   │   └── teamlead/       # TLDashboard, TLProjects, TLTasks, TLTeam, TLReports
│   │   ├── services/           # Axios API services (auth, users, teams, projects, tasks, attendance, leaves)
│   │   ├── App.jsx             # Route definitions & RBAC guards
│   │   ├── index.css           # Tailwind design tokens & component classes
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Express Backend
│   ├── config/
│   │   ├── db.js               # PostgreSQL connection pool
│   │   ├── schema.sql          # 12 Normalized relational tables & triggers
│   │   └── initDb.js           # Database seed script
│   ├── controllers/            # 8 REST controllers
│   ├── middleware/             # JWT auth & RBAC authorization middleware
│   ├── routes/                 # Express API routes
│   ├── utils/                  # Activity logging & notifications helpers
│   ├── index.js                # Express entry point
│   ├── .env                    # Environment variables
│   └── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Database Setup (PostgreSQL)

1. Make sure PostgreSQL is installed and running on your machine.
2. Create a database named `Jodify`:
   ```sql
   CREATE DATABASE Jodify;
   ```
3. Update database credentials in [server/.env](file:///d:/Jodify/server/.env):
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=Jodify
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=7d
   ```
4. Run the database migration and seeder:
   ```bash
   cd server
   npm run db:init
   ```

### 2. Start the Backend Server

```bash
cd server
npm run dev
# or: npm start
```
The server will run on `http://localhost:5000`.

### 3. Start the Frontend Client

```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@Jodify.com` | `admin123` |
| **Team Leader** | `sarah@Jodify.com` | `leader123` |
| **Employee** | `john@Jodify.com` | `employee123` |

---

## 🔒 Security & Data Integrity

- **Password Hashing**: Bcrypt with 12 salt rounds.
- **JWT Authorization**: Authenticated HTTP requests verified by middleware, storing minimal payload (`userId`, `role`).
- **Endpoint Protection**: Strict `authorize('admin')`, `authorize('team_leader')`, and role-based data filtering.
- **PostgreSQL Referential Integrity**: Foreign keys with `CASCADE` and `SET NULL` configurations, unique constraints, and automated `updated_at` triggers.
