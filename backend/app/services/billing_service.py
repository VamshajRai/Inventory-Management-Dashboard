from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.invoice import Invoice, InvoiceItem
from app.models.product import Product
from app.schemas.invoice import InvoiceCreate
from app.services.product_service import adjust_stock


def create_invoice(db: Session, invoice_in: InvoiceCreate, user_id: int) -> Invoice:
    total_amount = 0.0
    invoice_items_data = []

  
    for item in invoice_in.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {item.product_id} not found"
            )

        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}'. Available: {product.quantity}, requested: {item.quantity}"
            )

      
        subtotal = product.price * item.quantity
        total_amount += subtotal

        invoice_items_data.append({
            "product_id": product.id,
            "quantity": item.quantity,
            "unit_price": product.price
        })

    new_invoice = Invoice(
        user_id=user_id,
        customer_name=invoice_in.customer_name,
        total_amount=total_amount,
        status="pending"
    )
    db.add(new_invoice)
    db.flush()  

    for item_data in invoice_items_data:
        invoice_item = InvoiceItem(
            invoice_id=new_invoice.id,
            product_id=item_data["product_id"],
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"]
        )
        db.add(invoice_item)

        adjust_stock(
            db=db,
            product_id=item_data["product_id"],
            user_id=user_id,
            quantity_change=-item_data["quantity"], 
            change_type="sale",
            note=f"Sold via invoice #{new_invoice.id}"
        )

    db.commit()
    db.refresh(new_invoice)
    return new_invoice


def get_invoices(db: Session, skip: int = 0, limit: int = 100) -> list[Invoice]:
    return db.query(Invoice).offset(skip).limit(limit).all()


def get_invoice_by_id(db: Session, invoice_id: int) -> Invoice:
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found"
        )
    return invoice


def update_invoice_status(db: Session, invoice_id: int, new_status: str) -> Invoice:
    invoice = get_invoice_by_id(db, invoice_id)
    invoice.status = new_status
    db.commit()
    db.refresh(invoice)
    return invoice