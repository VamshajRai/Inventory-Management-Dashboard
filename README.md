# Inventory Management Dashboard

A full-stack web application for small and medium-sized businesses to manage inventory, billing, and stock levels through a simple, intuitive interface.

## Live Demo

- **App:** https://inventory-management-dashboard-fawn.vercel.app


> Note: the backend is hosted on Render's free tier, which spins down after 15 minutes of inactivity. The first request after a quiet period may take 30–50 seconds to respond while it wakes back up.

## Screenshots
![Register](screenshots/1.png)
![Login](screenshots/2.png)
![Dashboard](screenshots/3.png)
![Product](screenshots/4.png)
![Add_Product](screenshots/5.png)
![Billing](screenshots/6.png)
![Add_Billing](screenshots/7.png)
![staff_product](screenshots/8.png)


## Features

- **Secure Authentication** — JWT-based login with access + refresh tokens, password hashing via bcrypt
- **Role-Based Access Control** — Admin and Staff roles with different permissions
- **Product Management** — Create, view, update, and (soft) delete products
- **Automated Billing** — Create invoices that automatically look up real-time prices and deduct stock
- **Real-Time Inventory Updates** — Every stock change is logged with a full audit trail
- **Low-Stock Alerts** — Dashboard widget surfaces products at or below their reorder threshold
- **Unpaid Invoices Widget** — Dashboard shows all pending invoices at a glance
- **Search, Filter, Sort & CSV Export** — On the products table
- **Responsive Dashboard UI** — Built with vanilla HTML/CSS/JS

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | FastAPI (Python) |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Hosting | Render (backend + DB), Vercel (frontend) |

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
│   └── requirements.txt
├── frontend/
│   ├── login.html / register.html
│   ├── index.html                 # Dashboard
│   ├── products.html
│   ├── billing.html
│   ├── css/
│   └── js/
```

## Getting Started (Local Development)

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

## License

Personal / educational project — no license specified yet.