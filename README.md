       <<<<<<< HEAD
# Online Cable Management System (OCMS)

A complete, functional, full-stack web application built for managing cable television services, customer subscriptions, simulated online payments, complaints, notifications, and administrative reporting.

---

## Project Description

The **Online Cable Management System (OCMS)** simplifies cable television service management by providing dedicated portals for **Customers** and **Administrators**:

- **Customers** can register, log in, update their profile, browse available cable packages, subscribe to or renew plans, complete simulated online payments, view payment history and statuses, register and track complaints, and read notifications.
- **Administrators** can manage customers (view, search, add, edit, delete), manage cable packages, monitor all subscriptions and payments, update complaint statuses with remarks, send notifications, and view/export system reports as CSV.

---

## Technologies Used

- **Frontend:** React.js (Create React App), React Router, HTML5, Modern CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`
- **Database:** SQLite (via `sql.js` with persistent storage in `backend/data/ocms.db`)

---

## Project Folder Structure

```text
Online_Cable_Management_System/
├── backend/
│   ├── data/
│   │   └── ocms.db                 # Persistent SQLite database file (auto-created)
│   ├── src/
│   │   ├── controllers/            # Request handlers (auth, users, packages, subscriptions, payments, complaints, notifications, dashboard)
│   │   ├── database/
│   │   │   └── db.js               # SQLite initialization, schema, and seed data
│   │   ├── middleware/
│   │   │   └── auth.js             # JWT authentication & role-based access control
│   │   ├── routes/                 # Express API route definitions
│   │   ├── utils/
│   │   │   └── jwt.js              # JWT token generation & verification helpers
│   │   └── server.js               # Express server entry point
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.js           # Customer & Admin sidebar/topbar layouts
│   │   ├── context/
│   │   │   └── AuthContext.js      # Authentication state & token persistence
│   │   ├── pages/
│   │   │   ├── public/             # LandingPage, LoginPage, RegisterPage
│   │   │   ├── customer/           # CustomerDashboard, CustomerProfile, CablePackages, MySubscriptions, PaymentPage, PaymentHistory, Complaints, CustomerNotifications
│   │   │   └── admin/              # AdminDashboard, ManageCustomers, ManagePackages, ManageSubscriptions, ManagePayments, ManageComplaints, Reports, AdminNotifications
│   │   ├── services/
│   │   │   └── api.js              # Centralized REST API client
│   │   ├── styles/                 # global.css, landing.css, additional.css
│   │   └── App.js                  # Application routing & protected routes
│   └── package.json
└── README.md
```

---

## Installation Instructions

Make sure **Node.js** (v18+ recommended) and **npm** are installed on your computer.

1. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

---

## Database Setup

No manual database installation or configuration is required.

When the backend starts for the first time, `backend/src/database/db.js` automatically:
1. Creates `backend/data/ocms.db` if it does not exist.
2. Creates all 6 relational tables (`users`, `cable_packages`, `subscriptions`, `payments`, `complaints`, `notifications`).
3. Seeds the 4 sample cable plans (`Basic Plan`, `Standard Plan`, `Premium Plan`, `Family Plan`), demo accounts (with `bcryptjs` hashed passwords), and sample subscription/payment/notification records.

---

## How to Run the Application Locally

Open two terminal windows:

### 1. Run the Backend Server
```bash
cd backend
npm start
```
The backend API will start at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Run the Frontend Application
```bash
cd frontend
npm start
```
The React application will open at `http://localhost:3000`.

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@ocms.com` | `Admin@123` |
| **Customer** | `customer@ocms.com` | `Customer@123` |
=======
# Online-Cable-Management-System
Online Cable Management System Project
   >>>>>>> cd740e6c2a416665411a34b29bc522ca09c5cc1b
