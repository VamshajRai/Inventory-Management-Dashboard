from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.product import Product
from app.models.stock_log import StockLog
from app.schemas.product import ProductCreate, ProductUpdate


def create_product(db: Session, product_in: ProductCreate) -> Product:
    # Check for duplicate SKU before creating
    existing = db.query(Product).filter(Product.sku == product_in.sku).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A product with this SKU already exists"
        )

    new_product = Product(**product_in.model_dump())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


def get_products(db: Session, skip: int = 0, limit: int = 100) -> list[Product]:
   
    return db.query(Product).filter(Product.is_active == True).offset(skip).limit(limit).all()


def get_product_by_id(db: Session, product_id: int) -> Product:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    return product


def update_product(db: Session, product_id: int, product_in: ProductUpdate) -> Product:
    product = get_product_by_id(db, product_id)

 
    update_data = product_in.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product

def delete_product(db: Session, product_id: int) -> None:
   
    product = get_product_by_id(db, product_id)
    product.is_active = False
    db.commit()



def adjust_stock(
    db: Session,
    product_id: int,
    user_id: int,
    quantity_change: int,
    change_type: str,
    note: str | None = None
) -> Product:
    product = get_product_by_id(db, product_id)

    new_quantity = product.quantity + quantity_change
    if new_quantity < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient stock for this operation"
        )

    product.quantity = new_quantity

    log_entry = StockLog(
        product_id=product_id,
        user_id=user_id,
        change_type=change_type,
        quantity_change=quantity_change,
        resulting_quantity=new_quantity,
        note=note
    )
    db.add(log_entry)
    db.commit()
    db.refresh(product)
    return product