from pydantic import BaseModel
from datetime import datetime


class StockLogResponse(BaseModel):
    id: int
    product_id: int
    user_id: int
    change_type: str
    quantity_change: int
    resulting_quantity: int
    note: str | None
    created_at: datetime

    class Config:
    
        from_attributes = True