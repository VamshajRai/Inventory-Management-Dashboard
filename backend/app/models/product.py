from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.sql import func
from app.database import Base


class Product(Base):
    __tablename__ = "products"


    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)

  
    sku = Column(String, unique=True, index=True, nullable=False)

  
    quantity = Column(Integer, default=0, nullable=False)
    price = Column(Float, nullable=False)
    low_stock_threshold = Column(Integer, default=10, nullable=False)
    category = Column(String, nullable=True)

  
    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())