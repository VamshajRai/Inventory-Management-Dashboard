from pydantic import BaseModel, field_validator
from datetime import datetime



class InvoiceItemCreate(BaseModel):
    product_id: int
    quantity: int

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, value: int) -> int:
        if value <= 0:
            raise ValueError("Quantity must be greater than zero")
        return value



class InvoiceCreate(BaseModel):
    customer_name: str | None = None
    items: list[InvoiceItemCreate]  

    @field_validator("items")
    @classmethod
    def validate_items_not_empty(cls, value: list[InvoiceItemCreate]) -> list[InvoiceItemCreate]:
        if len(value) == 0:
            raise ValueError("Invoice must contain at least one item")
        return value

    class Config:
        json_schema_extra = {
            "example": {
                "customer_name": "John Doe",
                "items": [
                    {"product_id": 1, "quantity": 2},
                    {"product_id": 3, "quantity": 1}
                ]
            }
        }



class InvoiceItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float

    class Config:
        from_attributes = True


class InvoiceResponse(BaseModel):
    id: int
    user_id: int
    customer_name: str | None
    total_amount: float
    status: str
    created_at: datetime
    items: list[InvoiceItemResponse] 

    class Config:
        from_attributes = True



class InvoiceStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        allowed = {"pending", "paid", "cancelled"}
        if value not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return value