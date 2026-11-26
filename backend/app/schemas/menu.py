
from pydantic import BaseModel, ConfigDict


class MenuItemCreate(BaseModel):
    name: str
    category: str
    price: float
    description: str = ""
    available: bool = True


class MenuItemResponse(MenuItemCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
