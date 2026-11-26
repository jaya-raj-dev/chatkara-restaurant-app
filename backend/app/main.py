
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
# from app.database import engine
from app.database import Base, engine
from app import models
from app.routers import menu
from app.routers import inventory
from app.routers import orders

app = FastAPI(
    title="Chatkara Restaurant API",
    description="Backend API for Chatkara Restaurant Management",
    version="1.0.0"
)

# Register Menu API
app.include_router(menu.router)
app.include_router(inventory.router)
app.include_router(orders.router)

# Allow Angular frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to Chatkara API!"
    }


@app.get("/health/db")
def check_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "PostgreSQL connected successfully!"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Database connection failed. Check backend configuration."
        )
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)

    