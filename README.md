# Expense Tracker Full Stack

A production-ready full stack expense tracker built with React, Tailwind CSS, Spring Boot, JWT authentication, and MongoDB.

## Live Deployment

- Frontend: https://expensetracker-fe.vercel.app/
- Backend API: https://expensetracker-be-9gz8.onrender.com

---

## Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router

### Backend
- Spring Boot
- Spring Security
- JWT Authentication
- MongoDB
- Maven

### Database
- MongoDB Atlas

---

## Features

- Secure JWT Authentication
- User Registration & Login
- Add, Edit, Delete Transactions
- Income & Expense Tracking
- Category Management
- Monthly Analytics Dashboard
- Responsive UI
- RESTful API Architecture
- Production Deployment

---

## System Design

- React SPA communicates with Spring Boot REST APIs over HTTPS.
- JWT access token is stored in localStorage and attached using the Authorization header.
- MongoDB stores users, categories, and transactions.
- Analytics are calculated server-side and rendered on the dashboard.

---

## Folder Structure

```bash
expense-tracker/
│
├── frontend/   # React + Vite + Tailwind
└── backend/    # Spring Boot + MongoDB
```

---

## Database Schema

### users

```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "password": "BCrypt hash",
  "role": "string",
  "enabled": true,
  "createdAt": "instant",
  "updatedAt": "instant"
}
```

### transactions

```json
{
  "id": "string",
  "userId": "string",
  "type": "INCOME | EXPENSE",
  "amount": "decimal",
  "category": "string",
  "note": "string",
  "date": "YYYY-MM-DD",
  "createdAt": "instant",
  "updatedAt": "instant"
}
```

### categories

```json
{
  "id": "string",
  "name": "string",
  "type": "INCOME | EXPENSE",
  "userId": "string | null",
  "isDefault": true,
  "createdAt": "instant"
}
```

---

## API Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
```

### Users

```http
GET    /api/users/me
PATCH  /api/users/me
PATCH  /api/users/me/password
```

### Categories

```http
GET    /api/categories
POST   /api/categories
PUT    /api/categories/{id}
DELETE /api/categories/{id}
```

### Transactions

```http
GET    /api/transactions
POST   /api/transactions
GET    /api/transactions/{id}
PUT    /api/transactions/{id}
DELETE /api/transactions/{id}
```

### Analytics

```http
GET /api/analytics/summary
GET /api/analytics/monthly
GET /api/analytics/categories?type=EXPENSE
```

---

## Environment Variables

### Backend (`backend/.env.example`)

```env
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRATION=
```

### Frontend (`frontend/.env.example`)

```env
VITE_API_BASE_URL=https://spring-backend-ooki.onrender.com
```

> JWT secret must be at least 32 characters long for HS256.

---

## Run Locally

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Deployment

### Frontend
Deployed on Vercel

🔗 https://spring-frontend-psi.vercel.app/

### Backend
Deployed on Render

🔗 https://spring-backend-ooki.onrender.com

### Database
MongoDB Atlas Cloud Database

---

## Future Improvements

- Budget Planning
- Recurring Transactions
- Export Reports as PDF/CSV
- Email Notifications
- Multi-Currency Support
- Dark Mode
- Admin Dashboard

---

## Author

Developed by Teja Swaroop Battula
