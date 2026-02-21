
def compute_watchlist_signal(df, cols):
    print(">>> compute_watchlist_signal CALLED")
    """
    df   : pandas DataFrame for ONE stock
    cols : detected column mapping
    """

    price_col = cols["price"]
    volume_col = cols["volume"]
    symbol = cols.get("symbol", "UNKNOWN")

    # Safety check
    if df.empty or price_col is None:
        return None

    df = df.sort_values(cols["date"]) if cols.get("date") else df

    latest = df.iloc[-1].copy()
    previous = df.iloc[-2].copy() if len(df) > 1 else latest

    # ✅ Clean & convert prices ONCE
    try:
        last_price = float(
            str(latest[price_col])
            .replace("₹", "")
            .replace(",", "")
            .strip()
        )

        previous_price = float(
            str(previous[price_col])
            .replace("₹", "")
            .replace(",", "")
            .strip()
        )
    except:
        return None

    # ✅ Correct price change %
    change_pct = (
        ((last_price - previous_price) / previous_price) * 100
        if previous_price != 0
        else 0
    )

    # Trend logic
    if change_pct > 0.5:
        trend = "BULLISH"
        score = min(80, int(50 + change_pct * 5))
    elif change_pct < -0.5:
        trend = "BEARISH"
        score = max(20, int(50 + change_pct * 5))
    else:
        trend = "NEUTRAL"
        score = 50

    reason = f"Price changed by {change_pct:.2f}%"

    # ✅ Safe volume handling
    try:
        volume = int(
            str(latest[volume_col])
            .replace(",", "")
            .strip()
        )
    except:
        volume = 0

    return {
        "symbol": symbol,
        "price": round(last_price, 2),
        "volume": volume,
        "change_pct": round(float(change_pct), 2),
        "trend": trend,
        "score": score,
        "reason": reason
    }
