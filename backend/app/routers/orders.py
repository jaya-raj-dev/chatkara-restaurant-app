
from fastapi import APIRouter, Depends,HTTPException
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models.order import RestaurantOrder, OrderItem
from app.schemas.orders import OrderCreate, OrderResponse,OrderStatusUpdate


router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


@router.get("/", response_model=list[OrderResponse])
def get_orders(db: Session = Depends(get_db)):
    return (
        db.query(RestaurantOrder)
        .options(selectinload(RestaurantOrder.items))
        .order_by(RestaurantOrder.id.desc())
        .all()
    )


@router.post("/", response_model=OrderResponse, status_code=201)
def create_order(
    order: OrderCreate,
    db: Session = Depends(get_db)
):
    order_data = order.model_dump(exclude={"items"})

    new_order = RestaurantOrder(**order_data)

    for item in order.items:
        new_order.items.append(
            OrderItem(**item.model_dump())
        )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    return new_order


@router.put("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db)
):
    order = (
        db.query(RestaurantOrder)
        .options(selectinload(RestaurantOrder.items))
        .filter(RestaurantOrder.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order.status = status_data.status

    db.commit()
    db.refresh(order)

    return order

@router.delete("/{order_id}")
def delete_order(
    order_id: int,
    db: Session = Depends(get_db)
):
    order = db.query(RestaurantOrder).filter(
        RestaurantOrder.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    db.delete(order)
    db.commit()

    return {
        "message": "Order deleted successfully",
        "order_id": order_id
    }