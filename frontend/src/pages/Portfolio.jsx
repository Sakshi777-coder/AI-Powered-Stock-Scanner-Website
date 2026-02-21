import axios from "axios";
import React, { useEffect, useState, useMemo } from "react";
import apiRequest from "../services/api";
import PortfolioTable from "../components/PortfolioTable";
import CandleChart from "../components/CandleChart";
import PageTransition from "../components/PageTransition";
import { motion } from "framer-motion";
import "../styles/portfolio.css";
import LiveMarketChart from "../components/LiveMarketChart";
import { toast } from "react-hot-toast";

export default function Portfolio() {
  const [rows, setRows] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [sellSymbol, setSellSymbol] = useState(null);
  const [sellQty, setSellQty] = useState("");

  /* ===============================
     LOAD PORTFOLIO (UNCHANGED API)
     =============================== */
  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        const data = await apiRequest("/portfolio/portfolio");

        // ✅ GROUP HOLDINGS BY SYMBOL
        const grouped = {};

        data.forEach((stock) => {
          const symbol = stock.symbol;
          const qty = stock.quantity ?? stock.qty ?? 1;

          if (!grouped[symbol]) {
            grouped[symbol] = {
              ...stock,
              qty: 0,
              buy_price: Number(stock.buy_price || 0),
              current_price: Number(stock.current_price || stock.buy_price || 0),
            };
          }

          grouped[symbol].qty += qty;
        });

        // ✅ GET LIVE PRICES (FRONTEND ONLY)
        const priceMap = {};
        try {
          const summary = await apiRequest("/dashboard/summary");
          summary?.top_stocks?.forEach((s) => {
            priceMap[s.symbol] = Number(s.price) || 0;
          });
        } catch {}

        const enriched = Object.values(grouped).map((s) => ({
          ...s,
          current_price: priceMap[s.symbol] ?? s.current_price,
        }));

        setRows(enriched);
        setSelectedSymbol(enriched?.[0]?.symbol || null);
      } catch (err) {
        console.error("Portfolio load failed:", err);
        setRows([]);
      }
    };

    loadPortfolio();
  }, []);

  /* ===============================
     TOTAL P&L (NO DAY GAIN)
     =============================== */
  const pnlSummary = useMemo(() => {
    let invested = 0;
    let current = 0;

    rows.forEach((r) => {
      invested += r.qty * r.buy_price;
      current += r.qty * r.current_price;
    });

    const totalPnl = current - invested;
    const totalPercent = invested ? (totalPnl / invested) * 100 : 0;

    return { invested, current, totalPnl, totalPercent };
  }, [rows]);

  const isProfit = pnlSummary.totalPnl >= 0;

  /* ===============================
     SELL LOGIC (UNCHANGED API)
     =============================== */
     const sellStock = async () => {
      const holding = rows.find(r => r.symbol === sellSymbol);
      if (!holding) return;
    
      const qty = Number(sellQty);
    
      if (!qty || qty <= 0 || qty > holding.qty) {
        toast.error("Cannot sell more than owned quantity");
        return;
      }
    
      try {
        await apiRequest(
  `/portfolio/sell?symbol=${sellSymbol}&quantity=${qty}`,
  "POST"
);


    
        const data = await apiRequest("/portfolio/portfolio");
    
        const grouped = {};
        data.forEach(stock => {
          const symbol = stock.symbol;
          const q = stock.quantity ?? stock.qty ?? 1;
    
          if (!grouped[symbol]) {
            grouped[symbol] = {
              ...stock,
              qty: 0,
              buy_price: Number(stock.buy_price || 0),
              current_price: Number(stock.current_price || stock.buy_price || 0),
            };
          }
          grouped[symbol].qty += q;
        });
    
        setRows(Object.values(grouped));
        toast.success("Stock sold successfully");
    
      } catch (err) {
        console.error(err);
        toast.error("Sell failed");
      } finally {
        setSellModalOpen(false);
        setSellQty("");
      }
    };
    
  const openSellModal = (symbol) => {
    setSellSymbol(symbol);
    setSellQty("");
    setSellModalOpen(true);
  };

  return (
    <PageTransition>
      <motion.div
        className="page-wrapper"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="portfolio-card">
          <div className="portfolio-header">
            <h2>My Portfolio</h2>
            <p>Your long-term investments overview</p>
          </div>

          {/* ===== P&L SUMMARY ===== */}
          <div className="pl-cards">
            <div className="pl-card">
              <span>Invested</span>
              <h3>₹{pnlSummary.invested.toLocaleString()}</h3>
            </div>

            <div className="pl-card">
              <span>Current Value</span>
              <h3>₹{pnlSummary.current.toLocaleString()}</h3>
            </div>

            <div className={`pl-card ${isProfit ? "profit" : "loss"}`}>
              <span>Total P&amp;L</span>
              <h3>
                {pnlSummary.totalPnl >= 0 ? "+" : "-"}₹
                {Math.abs(pnlSummary.totalPnl).toLocaleString()}
              </h3>
              <p>{pnlSummary.totalPercent.toFixed(2)}%</p>
            </div>
          </div>

          {/* ===== PORTFOLIO PERFORMANCE ===== */}
          <div className="portfolio-chart premium-performance">
            {selectedSymbol ? (
              <CandleChart key={selectedSymbol} symbol={selectedSymbol} />
            ) : (
              <div className="empty-chart">Select a stock</div>
            )}
          </div>

          {/* ===== HOLDINGS ===== */}
          <div className="portfolio-holdings-card">
            <h4 className="holdings-title">Holdings</h4>

            <PortfolioTable
              data={rows}
              onSelect={setSelectedSymbol}
              onSell={openSellModal}
            />
          </div>

          {/* ===== SELL POPUP ===== */}
          {sellModalOpen && (
            <div className="modal-backdrop">
              <div className="sell-modal">
                <h3>Sell {sellSymbol}</h3>

                <input
                  type="number"
                  placeholder="Enter quantity"
                  value={sellQty}
                  onChange={(e) => setSellQty(e.target.value)}
                />

                <div className="modal-actions">
                  <button onClick={() => setSellModalOpen(false)}>
                    Cancel
                  </button>
                  <button onClick={sellStock}>Confirm Sell</button>
                </div>
              </div>
            </div>
          )}

          {/* ===== LIVE MARKET ===== */}
          {selectedSymbol && (
            <div className="live-market-section">
              <h3 className="section-title">Holding Market</h3>
              <LiveMarketChart symbol={selectedSymbol} />
            </div>
          )}
        </div>
      </motion.div>
    </PageTransition>
  );
          }
