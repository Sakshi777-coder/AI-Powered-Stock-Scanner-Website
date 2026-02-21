from app.state import app_state


def handle_numeric_query(query: str):
    query = query.lower()

    try:
        df = load_stock_dataframe()  # whatever function you already use
    except Exception:
        return None

    if df is None or df.empty:
        return None

    cols = [c.lower() for c in df.columns]

    # Detect volume queries
    if "volume" in query:
        if "volume" not in cols:
            return "Volume data is not available."

        top = df.sort_values(by="volume", ascending=False).iloc[0]
        return f"The highest volume stock is {top['symbol']} with volume {int(top['volume'])}."

    # Detect price queries
    price_column = None
    for c in ["close", "price", "ltp", "last"]:
        if c in cols:
            price_column = c
            break

    if price_column and "price" in query:
        top = df.sort_values(by=price_column, ascending=False).iloc[0]
        return f"The highest priced stock is {top['symbol']} at {top[price_column]}."

    return None
