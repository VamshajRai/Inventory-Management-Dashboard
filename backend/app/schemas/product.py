from pydantic import BaseModel, field_validator
from datetime import datetime



class ProductCreate(BaseModel):
    name: str
    sku: str
    quantity: int = 0
    price: float
    low_stock_threshold: int = 10
    category: str | None = None  

   
    @field_validator("quantity", "low_stock_threshold")
    @classmethod
    def validate_non_negative(cls, value: int) -> int:
        if value < 0:
            raise ValueError("Value cannot be negative")
        return value

    @field_validator("price")
    @classmethod
    def validate_price(cls, value: float) -> float:
        if value <= 0:
            raise ValueError("Price must be greater than zero")
        return value

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Wireless Mouse",
                "sku": "WM-1001",
                "quantity": 50,
                "price": 19.99,
                "low_stock_threshold": 10,
                "category": "Electronics"
            }
        }


class ProductUpdate(BaseModel):
    name: str | None = None
    sku: str | None = None
    quantity: int | None = None
    price: float | None = None
    low_stock_threshold: int | None = None
    category: str | None = None

    @field_validator("quantity", "low_stock_threshold")
    @classmethod
    def validate_non_negative(cls, value: int | None) -> int | None:
        if value is not None and value < 0:
            raise ValueError("Value cannot be negative")
        return value

    @field_validator("price")
    @classmethod
    def validate_price(cls, value: float | None) -> float | None:
        if value is not None and value <= 0:
            raise ValueError("Price must be greater than zero")
        return value

class ProductResponse(BaseModel):
    id: int
    name: str
    sku: str
    quantity: int
    price: float
    low_stock_threshold: int
    category: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime | None




    class Config:
      
        from_attributes = True