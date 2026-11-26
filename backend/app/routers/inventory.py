
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.inventory import InventoryItem
from app.schemas.inventory import (
    InventoryItemCreate,
    InventoryItemResponse
)

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"]
)


@router.get("/", response_model=list[InventoryItemResponse])
def get_inventory_items(db: Session = Depends(get_db)):
    return db.query(InventoryItem).order_by(InventoryItem.id).all()


@router.post(
    "/",
    response_model=InventoryItemResponse,
    status_code=status.HTTP_201_CREATED
)
def create_inventory_item(
    item: InventoryItemCreate,
    db: Session = Depends(get_db)
):
    new_item = InventoryItem(**item.model_dump())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@router.put("/{item_id}", response_model=InventoryItemResponse)
def update_inventory_item(
    item_id: int,
    item: InventoryItemCreate,
    db: Session = Depends(get_db)
):
    existing_item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id
    ).first()

    if not existing_item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found"
        )

    for key, value in item.model_dump().items():
        setattr(existing_item, key, value)

    db.commit()
    db.refresh(existing_item)
    return existing_item


@router.delete("/{item_id}")
def delete_inventory_item(
    item_id: int,
    db: Session = Depends(get_db)
):
    existing_item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id
    ).first()

    if not existing_item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found"
        )

    db.delete(existing_item)
    db.commit()

    return {"message": "Inventory item deleted successfully"}
