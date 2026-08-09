from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, products, invoices, alerts  


app = FastAPI(
    title="Inventory Management Dashboard API",
    description="Backend API for inventory, billing, and stock management",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://inventory-management-dashboard-fawn.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(products.router)
app.include_router(invoices.router)
app.include_router(alerts.router)



@app.get("/")
def root():
    return {"message": "Inventory Management API is running"}