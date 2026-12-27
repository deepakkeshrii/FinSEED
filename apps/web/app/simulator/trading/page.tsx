"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  DataProvenance,
  OrderType,
  type HoldingSnapshot,
  type OrderFillEvent,
  type OrderSnapshot,
  type PriceTickEvent,
  type TradeSnapshot,
  type WalletSnapshot,
  type WatchlistSnapshot,
} from "@finseed/shared-types";
import * as api from "../../../lib/api-client";
import { useRealtimeSocket } from "../../../lib/useRealtimeSocket";
import { DataProvenanceBadge } from "../../../components/DataProvenanceBadge";
import { useAuth } from "../../providers";

function formatMoney(value: string | number): string {
  return `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function TradingSimulatorPage() {
  const { user, loading } = useAuth();

  const [wallet, setWallet] = useState<WalletSnapshot | null>(null);
  const [watchlists, setWatchlists] = useState<WatchlistSnapshot[]>([]);
  const [holdings, setHoldings] = useState<HoldingSnapshot[]>([]);
  const [orders, setOrders] = useState<OrderSnapshot[]>([]);
  const [trades, setTrades] = useState<TradeSnapshot[]>([]);
  const [liveTicks, setLiveTicks] = useState<Record<string, PriceTickEvent>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newWatchlistName, setNewWatchlistName] = useState("");
  const [watchSymbol, setWatchSymbol] = useState("");

  const [orderSymbol, setOrderSymbol] = useState("");
  const [orderSide, setOrderSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<OrderType>(OrderType.MARKET);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [orderLimitPrice, setOrderLimitPrice] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const refreshAll = useCallback(async () => {
    const [w, lists, h, o, t] = await Promise.all([
      api.getWalletSnapshot("trading_sim"),
      api.listWatchlists(),
      api.listHoldings(),
      api.listOrders(),
      api.listTrades(),
    ]);
    setWallet(w);
    setWatchlists(lists);
    setHoldings(h);
    setOrders(o);
    setTrades(t);
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([
      api.getWalletSnapshot("trading_sim"),
      api.listWatchlists(),
      api.listHoldings(),
      api.listOrders(),
      api.listTrades(),
    ])
      .then(([w, lists, h, o, t]) => {
        if (cancelled) return;
        setWallet(w);
        setWatchlists(lists);
        setHoldings(h);
        setOrders(o);
        setTrades(t);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof api.ApiError ? err.message : "Could not load the trading simulator.");
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const watchedSymbols = useMemo(() => watchlists.flatMap((w) => w.items.map((i) => i.symbol)), [watchlists]);
  const heldSymbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  const subscribedSymbols = useMemo(
    () => [...new Set([...watchedSymbols, ...heldSymbols])],
    [watchedSymbols, heldSymbols],
  );

  const handleTick = useCallback((event: PriceTickEvent) => {
    setLiveTicks((prev) => ({ ...prev, [event.symbol]: event }));
  }, []);

  const handleFill = useCallback(
    (event: OrderFillEvent) => {
      setNotice(`${event.side === "buy" ? "Bought" : "Sold"} ${event.quantity} ${event.symbol} @ ${formatMoney(event.price)}`);
      refreshAll().catch(() => undefined);
    },
    [refreshAll],
  );

  useRealtimeSocket(user ? subscribedSymbols : [], handleTick, handleFill);

  async function handleCreateWatchlist(e: React.FormEvent) {
    e.preventDefault();
    if (!newWatchlistName.trim()) return;
    await api.createWatchlist(newWatchlistName.trim());
    setNewWatchlistName("");
    refreshAll().catch(() => undefined);
  }

  async function handleAddToWatchlist(watchlistId: string) {
    if (!watchSymbol.trim()) return;
    setError(null);
    try {
      await api.addWatchlistItem(watchlistId, watchSymbol.trim().toUpperCase());
      setWatchSymbol("");
      refreshAll().catch(() => undefined);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not add that symbol.");
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!orderSymbol.trim()) return;
    setPlacingOrder(true);
    setError(null);
    try {
      await api.placeOrder({
        symbol: orderSymbol.trim().toUpperCase(),
        side: orderSide,
        orderType,
        quantity: orderQuantity,
        ...(orderType === OrderType.LIMIT ? { limitPrice: orderLimitPrice } : {}),
      });
      setNotice(`Order placed for ${orderSymbol.toUpperCase()}.`);
      setOrderLimitPrice("");
      refreshAll().catch(() => undefined);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not place that order.");
    } finally {
      setPlacingOrder(false);
    }
  }

  async function handleCancelOrder(orderId: string) {
    try {
      await api.cancelOrder(orderId);
      refreshAll().catch(() => undefined);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Could not cancel that order.");
    }
  }

  if (loading) return null;

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">Log in to practice trading with your virtual ₹1,00,000 balance.</p>
        <Link href="/login" className="btn" style={{ backgroundColor: "#0f5c4a", color: "white" }}>
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h1 className="h3 mb-1">Trading Practice Simulator</h1>
      <p className="text-muted mb-4">
        Every order here is simulated and paid for with virtual rupees — see the disclaimer banner above.
      </p>

      {notice && (
        <div className="alert alert-success alert-dismissible" role="alert">
          {notice}
          <button type="button" className="btn-close" onClick={() => setNotice(null)} />
        </div>
      )}
      {error && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError(null)} />
        </div>
      )}

      <div className="card mb-4">
        <div className="card-body">
          <h6 className="card-subtitle text-muted mb-2">Virtual balance</h6>
          <p className="h4 mb-0">{wallet ? formatMoney(wallet.balance) : "—"}</p>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <h2 className="h5">Place an order</h2>
          <form className="card card-body mb-4" onSubmit={handlePlaceOrder}>
            <div className="mb-2">
              <label className="form-label">Symbol</label>
              <input
                className="form-control"
                value={orderSymbol}
                onChange={(e) => setOrderSymbol(e.target.value)}
                placeholder="e.g. RELIANCE"
                required
              />
            </div>
            <div className="row g-2 mb-2">
              <div className="col">
                <label className="form-label">Side</label>
                <select className="form-select" value={orderSide} onChange={(e) => setOrderSide(e.target.value as "buy" | "sell")}>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </div>
              <div className="col">
                <label className="form-label">Order type</label>
                <select className="form-select" value={orderType} onChange={(e) => setOrderType(e.target.value as OrderType)}>
                  <option value={OrderType.MARKET}>Market</option>
                  <option value={OrderType.LIMIT}>Limit</option>
                </select>
              </div>
            </div>
            <div className="row g-2 mb-3">
              <div className="col">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  min={1}
                  className="form-control"
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(Number(e.target.value))}
                  required
                />
              </div>
              {orderType === OrderType.LIMIT && (
                <div className="col">
                  <label className="form-label">Limit price (₹)</label>
                  <input
                    className="form-control"
                    value={orderLimitPrice}
                    onChange={(e) => setOrderLimitPrice(e.target.value)}
                    placeholder="2450.00"
                    required
                  />
                </div>
              )}
            </div>
            <button type="submit" className="btn btn-success" disabled={placingOrder}>
              {placingOrder ? "Placing…" : `Place ${orderSide} order`}
            </button>
          </form>

          <h2 className="h5">Watchlists</h2>
          <form className="d-flex gap-2 mb-3" onSubmit={handleCreateWatchlist}>
            <input
              className="form-control"
              aria-label="New watchlist name"
              placeholder="New watchlist name"
              value={newWatchlistName}
              onChange={(e) => setNewWatchlistName(e.target.value)}
            />
            <button type="submit" className="btn btn-outline-secondary">
              Create
            </button>
          </form>

          {watchlists.length === 0 && <p className="text-muted">No watchlists yet — create one above.</p>}
          {watchlists.map((watchlist) => (
            <div className="card mb-3" key={watchlist.id}>
              <div className="card-header d-flex justify-content-between align-items-center">
                <span>{watchlist.name}</span>
                <div className="d-flex gap-2">
                  <input
                    className="form-control form-control-sm"
                    style={{ width: 140 }}
                    aria-label={`Add symbol to ${watchlist.name}`}
                    placeholder="Add symbol"
                    value={watchSymbol}
                    onChange={(e) => setWatchSymbol(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => handleAddToWatchlist(watchlist.id)}
                  >
                    Add
                  </button>
                </div>
              </div>
              <ul className="list-group list-group-flush">
                {watchlist.items.length === 0 && <li className="list-group-item text-muted">No instruments yet.</li>}
                {watchlist.items.map((item) => {
                  const tick = liveTicks[item.symbol];
                  return (
                    <li className="list-group-item d-flex justify-content-between align-items-center" key={item.symbol}>
                      <div>
                        <Link href={`/explorer/${item.symbol}`}>{item.symbol}</Link>{" "}
                        <span className="text-muted small">{item.name}</span>
                      </div>
                      <div className="text-end">
                        {tick ? (
                          <>
                            {formatMoney(tick.price)} <DataProvenanceBadge provenance={tick.provenance} />
                          </>
                        ) : (
                          <span className="text-muted small">Waiting for a tick…</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="col-lg-7">
          <h2 className="h5">Holdings</h2>
          <div className="table-responsive mb-4">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Qty</th>
                  <th>Avg price</th>
                  <th>Current</th>
                  <th>Unrealized P/L</th>
                </tr>
              </thead>
              <tbody>
                {holdings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-muted">
                      No holdings yet.
                    </td>
                  </tr>
                )}
                {holdings.map((holding) => {
                  const tick = liveTicks[holding.symbol];
                  const price = tick?.price ?? holding.currentPrice;
                  const provenance = tick?.provenance ?? holding.currentProvenance ?? DataProvenance.HISTORICAL;
                  return (
                    <tr key={holding.symbol}>
                      <td>{holding.symbol}</td>
                      <td>{holding.quantity}</td>
                      <td>{formatMoney(holding.avgPrice)}</td>
                      <td>
                        {price ? (
                          <>
                            {formatMoney(price)} <DataProvenanceBadge provenance={provenance} />
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={Number(holding.unrealizedPnl) >= 0 ? "text-success" : "text-danger"}>
                        {holding.unrealizedPnl ? formatMoney(holding.unrealizedPnl) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h2 className="h5">Open &amp; recent orders</h2>
          <div className="table-responsive mb-4">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Limit</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-muted">
                      No orders yet.
                    </td>
                  </tr>
                )}
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.symbol}</td>
                    <td className="text-capitalize">{order.side}</td>
                    <td className="text-capitalize">{order.orderType}</td>
                    <td>{order.quantity}</td>
                    <td>{order.limitPrice ? formatMoney(order.limitPrice) : "—"}</td>
                    <td className="text-capitalize">{order.status}</td>
                    <td>
                      {order.status === "open" && (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancelOrder(order.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="h5">Trade history</h2>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Realized P/L</th>
                  <th>Executed</th>
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-muted">
                      No trades yet.
                    </td>
                  </tr>
                )}
                {trades.map((trade) => (
                  <tr key={trade.id}>
                    <td>{trade.symbol}</td>
                    <td className="text-capitalize">{trade.side}</td>
                    <td>{trade.quantity}</td>
                    <td>
                      {formatMoney(trade.price)} <DataProvenanceBadge provenance={trade.provenance} />
                    </td>
                    <td className={trade.realizedPnl && Number(trade.realizedPnl) < 0 ? "text-danger" : "text-success"}>
                      {trade.realizedPnl ? formatMoney(trade.realizedPnl) : "—"}
                    </td>
                    <td className="small text-muted">{new Date(trade.executedAt).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
