# Hostel Admission Portal - Node.js Backend

A modern, responsive, and secure web application for student hostel room admissions, seat allocation, and administration.

## Backend Technology Stack
- **Runtime**: Node.js (v14+ recommended)
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens) & Bcrypt password hashing
- **Email Service**: Nodemailer (Ethereal test mail / Gmail SMTP)
- **Storage**: JSON File Database (`backend/data/`) with structured records for users, applications, rooms, admins, notifications, and settings

---

## Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```
*Alternatively, double-click `start_server.bat` on Windows.*

### 3. Open in Browser
Visit: **[http://localhost:8000](http://localhost:8000)**

---

## Default Credentials

### Administrator Portal
- **URL**: `http://localhost:8000/admin-login.html`
- **Username**: `admin`
- **Password**: `admin123`

### Demo Student
- Register a new account on the [Registration Page](http://localhost:8000/register.html) or log in with your student credentials.

---

## REST API Endpoints

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new student account |
| `POST` | `/api/auth/login` | Student login (returns JWT token) |
| `POST` | `/api/auth/admin-login` | Administrator login (returns admin JWT) |
| `POST` | `/api/auth/forgot-password` | Generate & email 6-digit OTP code |
| `POST` | `/api/auth/reset-password` | Verify & reset student password |

### 🛏️ Rooms & Seats (`/api`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/rooms` | Get room catalog (supports `type`, `min_price`, `max_price`) |
| `GET` | `/api/seats` | Get real-time seat availability & totals |

### 📝 Applications (`/api/applications` & `/api/admin/applications`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/applications` | Submit a new hostel admission application |
| `GET` | `/api/applications/user` | Get current user's submitted applications |
| `GET` | `/api/applications/status` | Instant public tracking by Application ID, Student ID, or Email |
| `GET` | `/api/admin/applications` | List all student applications (Admin) |
| `GET` | `/api/admin/applications/:id` | Get application details (Admin) |
| `POST` | `/api/admin/applications/update` | Approve / Reject application & update seat inventory |

### 🔔 Notifications & AI Concierge (`/api`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/notifications` | Get user notifications |
| `POST` | `/api/ai-chat` | AI Assistant concierge query & suggestions |

### ⚙️ Settings (`/api/settings`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/settings/user` | Update student profile & change password |
| `POST` | `/api/settings/admin` | Update admin credentials & seat capacities |

---

## Backward Compatibility
Legacy route paths (e.g. `/backend/apply.php`, `/backend/login.php`, `/backend/get_hostel_seats.php`) are maintained via Express routing aliases to ensure uninterrupted service for existing bookmarks.