
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.menu import MenuItem
from app.schemas.menu import MenuItemCreate, MenuItemResponse

router = APIRouter(
    prefix="/api/menu",
    tags=["Menu"]
)


# GET: Fetch all menu items
@router.get("/", response_model=list[MenuItemResponse])
def get_menu_items(db: Session = Depends(get_db)):
    return db.query(MenuItem).order_by(MenuItem.id).all()


# POST: Add a new menu item
@router.post("/", response_model=MenuItemResponse,
             status_code=status.HTTP_201_CREATED)
def create_menu_item(
    item: MenuItemCreate,
    db: Session = Depends(get_db)
):
    new_item = MenuItem(**item.model_dump())

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


# PUT: Update an existing menu item
@router.put("/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    item_id: int,
    item: MenuItemCreate,
    db: Session = Depends(get_db)
):
    existing_item = db.query(MenuItem).filter(
        MenuItem.id == item_id
    ).first()

    if not existing_item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    for key, value in item.model_dump().items():
        setattr(existing_item, key, value)

    db.commit()
    db.refresh(existing_item)

    return existing_item


# DELETE: Delete a menu item
@router.delete("/{item_id}")
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db)
):
    existing_item = db.query(MenuItem).filter(
        MenuItem.id == item_id
    ).first()

    if not existing_item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    db.delete(existing_item)
    db.commit()

    return {"message": "Menu item deleted successfully"}
