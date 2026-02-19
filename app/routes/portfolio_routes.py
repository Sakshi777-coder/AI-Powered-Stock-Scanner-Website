from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Portfolio
from app.state import app_state

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])

class BuyRequest(BaseModel):
    symbol: str

@router.post("/buy")
def buy_stock(payload: dict, db: Session = Depends(get_db)):
    raw_symbol = payload.get("symbol")
    frontend_price = payload.get("price")

    if not raw_symbol:
        raise HTTPException(status_code=400, detail="Symbol required")

    # Normalize symbol (DMART.NS -> DMART)
    symbol = raw_symbol.split(".")[0].upper()

    price = None

    # 1️⃣ Try dataset price (preferred)
    raw_df = app_state.get("raw_df")
    numeric_df = app_state.get("numeric_df")

    if raw_df is not None and numeric_df is not None:
        symbol_col = raw_df.columns[0]
        price_col = numeric_df.columns[0]

        match = raw_df[symbol_col].astype(str).str.upper() == symbol
        if match.any():
            idx = raw_df[match].index[0]
            try:
                price = float(numeric_df.iloc[idx][price_col])
            except Exception:
                price = None

    # 2️⃣ Fallback: frontend-provided price
    if price is None and frontend_price is not None:
        try:
            price = float(frontend_price)
        except Exception:
            price = None

    # ❌ Still no price → block safely
    if price is None:
        raise HTTPException(
            status_code=400,
            detail="Price not available for this stock"
        )

    # ✅ Save to portfolio
    new_stock = Portfolio(
        symbol=symbol,
        qty=1,
        price=price
    )

    db.add(new_stock)
    db.commit()
    db.refresh(new_stock)

    return {
        "success": True,
        "symbol": symbol,
        "price": price
    }

@router.get("/portfolio")
def get_portfolio(db: Session = Depends(get_db)):
    items = db.query(Portfolio).all()

    return [
        {
            "id": item.id,
            "symbol": item.symbol,
            "qty": item.qty,
            "price": item.price,
            "created_at": item.created_at,
        }
        for item in items
    ]