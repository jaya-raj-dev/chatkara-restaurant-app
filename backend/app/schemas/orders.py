
from datetime import datetime

from pydantic import BaseModel, ConfigDict
from typing import Literal

class OrderStatusUpdate(BaseModel):
    status: Literal[
        "Pending",
        "Preparing",
        "Ready",
        "Completed",
        "Cancelled"
    ]


class OrderItemCreate(BaseModel):
    menu_item_id: int | None = None
    name: str
    price: float
    quantity: int


class OrderItemResponse(OrderItemCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)


class OrderCreate(BaseModel):
    order_type: str
    table_number: int | None = None
    customer_name: str = ""
    customer_phone: str = ""

    subtotal: float
    discount: float = 0
    packaging_charge: float = 0
    gst_rate: float = 5
    gst_amount: float = 0
    total: float

    payment_method: str
    status: str = "Pending"

    items: list[OrderItemCreate]


class OrderResponse(OrderCreate):
    id: int
    date: datetime
    items: list[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)
