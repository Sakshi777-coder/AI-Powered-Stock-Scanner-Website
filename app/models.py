from sqlalchemy import Column, Integer, String, Boolean, TIMESTAMP
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    otp = Column(String(6))
    is_verified = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class Portfolio(Base):
    __tablename__ = "portfolio"

    id = Column(Integer, primary_key=True)
    symbol = Column(String)
    qty = Column(Integer, nullable=False, default=1)  
    price = Column(Float, nullable=False)
    created_at = Column(DateTime)