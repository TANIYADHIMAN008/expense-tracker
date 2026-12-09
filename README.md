# Expense Tracker

A full stack app where users register, log in and track their own daily expenses, with filters and a monthly summary.

**Stack:** FastAPI · PostgreSQL (SQLAlchemy) · JWT auth · React (Vite) · React Router · Axios

## Features
- Register / login with bcrypt-hashed passwords and JWT tokens
- Protected APIs: every user sees and edits only their own expenses
- Add, view, edit, delete expenses (title, amount, category, date, note)
- Default categories (Food, Travel, Bills, Shopping, Health, Entertainment, Other) plus user-added categories
- Filter by category and date range
- Summary: total spent this month and per category (with bar chart)
- Bonus: CSV export, Swagger docs at `/docs`

## Setup

### 1. Database
```sql
CREATE DATABASE expense_tracker;
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then edit DATABASE_URL and SECRET_KEY
uvicorn app.main:app --reload
```
API runs at http://localhost:8000, Swagger docs at http://localhost:8000/docs.
Tables and default categories are created automatically on first start.

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
App runs at http://localhost:5173.

## API

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register (201, 400 if email exists) | No |
| POST | /api/auth/login | Login, returns JWT (200, 401) | No |
| GET | /api/categories | List categories | Yes |
| POST | /api/categories | Add own category (bonus) | Yes |
| POST | /api/expenses | Add expense (201) | Yes |
| GET | /api/expenses?category_id=&from=&to= | List own expenses with filters | Yes |
| PUT | /api/expenses/{id} | Update expense (200, 404) | Yes |
| DELETE | /api/expenses/{id} | Delete expense (200, 404) | Yes |
| GET | /api/expenses/summary | Monthly total + total per category | Yes |
| GET | /api/expenses/export | Download CSV (bonus) | Yes |

Send the token as `Authorization: Bearer <token>`.

## Project structure
```
backend/app/
  core/       config, database, security (hash + JWT), deps (current user)
  models/     SQLAlchemy models
  schemas/    Pydantic request/response schemas
  routers/    auth, categories, expenses
  services/   expense business logic (filters, ownership, summary)
frontend/src/
  api/ context/ components/ pages/
```

## Screenshots
_Add screenshots / Postman collection here._
