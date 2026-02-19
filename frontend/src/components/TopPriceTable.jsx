console.log("TopPriceTable.jsx loaded");

import { buyStock } from "../services/api";

export default function TopPriceTable({ data = [], setBuyStock }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <p>No data available</p>;
  }

  const formatNumber = (value) =>
    typeof value === "number" && !isNaN(value)
      ? value.toLocaleString()
      : "NA";

      const handleBuy = async (stock) => {
  try {
    console.log("BUY CLICKED:", stock.symbol);

    await buyStock({
      symbol: stock.symbol,
      price:
        stock.price ||
        stock.current_price ||
        stock.close ||
        100,
    });

    alert("Stock added to portfolio");
  } catch (err) {
    console.error("Buy failed:", err);
    alert("Buy failed – check console");
  }
};

  return (
    <table className="stock-table">
      <thead>
        <tr>
          <th>Symbol</th>
          <th>Price</th>
          <th>Volume</th>
          <th>Buy</th>
        </tr>
      </thead>
      <tbody>
        {data.map((stock) => (
          <tr key={stock.symbol}>
            <td>{stock.symbol}</td>

            {/* PRICE */}
            <td>₹{formatNumber(stock.price)}</td>

            {/* VOLUME */}
            <td>{formatNumber(stock.volume)}</td>

            {/* BUY */}
            <td>
              <button
  onClick={(e) => {
    e.stopPropagation();
    handleBuy(stock);
  }}
>
  +
</button>



            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
