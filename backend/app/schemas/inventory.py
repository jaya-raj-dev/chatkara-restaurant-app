
from pydantic import BaseModel, ConfigDict


class InventoryItemCreate(BaseModel):
    name: str
    category: str
    quantity: float = 0
    unit: str
    minimum_stock: float = 5


class InventoryItemResponse(InventoryItemCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
