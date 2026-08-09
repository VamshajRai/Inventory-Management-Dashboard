from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, products, invoices, alerts  

# This creates the actual FastAPI application instance —
# everything (routes, middleware, docs) attaches to this "app" object
app = FastAPI(
    title="Inventory Management Dashboard API",
    description="Backend API for inventory, billing, and stock management",
    version="1.0.0"
)

# CORS (Cross-Origin Resource Sharing) middleware —
# without this, your frontend (running on a different port, e.g. 5500 or 3000)
# would be BLOCKED by the browser from calling this API on port 8000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # "*" allows any origin — fine for local dev, tighten this for production
    allow_credentials=True,
    allow_methods=["*"],  # allows GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],
)

# Mounts all routes from auth.py and products.py onto this app
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(invoices.router)
app.include_router(alerts.router)


# A simple root route — just to confirm the server is alive when you visit "/"
@app.get("/")
def root():
    return {"message": "Inventory Management API is running"}