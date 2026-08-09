from sqlalchemy.orm import Session
from app.models.product import Product


def get_low_stock_products(db: Session) -> list[Product]:
    
    return db.query(Product).filter(
        Product.quantity <= Product.low_stock_threshold
    ).all()