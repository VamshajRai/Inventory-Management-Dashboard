# Inventory Management Dashboard

A full-stack web application for small and medium-sized businesses to manage inventory, billing, and stock levels through a simple, intuitive interface.

## Features

- **Secure Authentication** — JWT-based login with access + refresh tokens, password hashing via bcrypt
- **Role-Based Access Control** — Admin and Staff roles with different permissions
- **Product Management** — Create, view, update, and (soft) delete products
- **Automated Billing** — Create invoices that automatically look up real-time prices and deduct stock
- **Real-Time Inventory Updates** — Every stock change is logged with a full audit trail
- **Low-Stock Alerts** — Dashboard widget surfaces products at or below their reorder threshold
- **Unpaid Invoices Widget** — Dashboard shows all pending invoices at a glance
- **Search, Filter, Sort & CSV Export** — On the products table
- **Responsive Dashboard UI** — Built with vanilla HTML/CSS/JS, 

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | FastAPI (Python) |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Auth | JWT (python-jose) + bcrypt (passlib) |

## Project Structure

```
inventory-dashboard/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py             # Settings loaded from .env
│   │   ├── database.py           # SQLAlchemy engine/session setup
│   │   ├── models/                # SQLAlchemy ORM models
│   │   ├── schemas/               # Pydantic request/response schemas
│   │   ├── routers/               # API endpoints (auth, products, invoices, alerts)
│   │   ├── services/              # Business logic layer
│   │   └── core/                  # Security (JWT/hashing) & auth dependencies
│   ├── alembic/                   # Database migrations
│   ├
│   └── requirements.txt
├── frontend/
│   ├── login.html / register.html
│   ├── index.html                 # Dashboard
│   ├── products.html
│   ├── billing.html
│   ├── css/
│   └── js/

```

## Getting Started

### Prerequisites

- Python 3.11+
- PostgreSQL 16+
- A modern web browser

### Backend Setup

1. Create and activate a virtual environment:
   ```
   python -m venv .venv
   .venv\Scripts\activate
   ```

2. Install dependencies:
   ```
   pip install -r backend/requirements.txt
   ```

3. Create the PostgreSQL database:
   ```sql
   CREATE DATABASE inventory_db;
   ```

4. Create `backend/.env`:
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/inventory_db
   SECRET_KEY=your_generated_secret_key
   ```
   Generate a secret key with:
   ```
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

5. Run migrations:
   ```
   cd backend
   alembic upgrade head
   ```

6. Start the server:
   ```
   uvicorn app.main:app --reload
   ```

   API docs available at `http://127.0.0.1:8000/docs`

### Frontend Setup

Serve the `frontend/` folder with any static file server, e.g. VS Code's Live Server extension, or:
```
cd frontend
python -m http.server 5500
```

Open `http://127.0.0.1:5500/login.html` to get started. Register a new account, then promote it to admin directly in the database if needed:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```

## Roles

| Action | Admin | Staff |
|---|---|---|
| View products | ✅ | ✅ |
| Create/edit products | ✅ | ❌ |
| Delete products | ✅ | ❌ |
| Create invoices (billing) | ✅ | ✅ |
| View invoices | ✅ | ✅ |

## Future Improvements
 
- Admin UI for managing user roles (currently requires direct database access)
- Automated test suite (`backend/tests/` is currently empty placeholders)
- Move refresh tokens to httpOnly cookies instead of `localStorage`, and tighten CORS before deploying
- PDF export for individual invoices, and email notifications for low-stock/unpaid invoices
- Docker + CI/CD setup for easier local setup and deployment


## License

Personal / educational project — no license specified yet.