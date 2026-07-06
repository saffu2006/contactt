# ContactHub - Contact Management System

A full-stack Contact Management System built with React, Node.js, Express, Prisma, and PostgreSQL.

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Lucide React, React Hot Toast  
**Backend:** Node.js, Express.js, Prisma ORM, PostgreSQL, JWT, bcryptjs, Multer

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL (database named `contact` must exist)

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env` and set your PostgreSQL password:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/contact"
JWT_SECRET="your_secret_key"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

Run database migration:
```bash
npx prisma migrate dev --name init
```

Start backend:
```bash
npm run dev
```
Backend runs on: http://localhost:5000

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/profile | Get current user profile |
| PUT | /api/auth/profile | Update profile + image |

### Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/contacts | Get all contacts (search, filter, paginate, sort) |
| GET | /api/contacts/stats | Get dashboard stats |
| GET | /api/contacts/:id | Get single contact |
| POST | /api/contacts | Create contact |
| PUT | /api/contacts/:id | Update contact |
| DELETE | /api/contacts/:id | Delete contact |
| PATCH | /api/contacts/favorite/:id | Toggle favorite |

---

## Features
- JWT Authentication (Register / Login / Logout)
- Add, Edit, Delete Contacts
- Search & Filter contacts
- Favorite contacts
- Image upload for contacts and profile
- Dark / Light mode toggle
- Responsive UI
- Pagination & Sorting
- Toast notifications
- Protected routes
