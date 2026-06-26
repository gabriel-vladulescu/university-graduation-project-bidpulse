import { Bell, Clock, Crown, Gavel, ImageIcon, Lock, Radio, Send, ShieldCheck, Timer, TrendingUp } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest, Auction, Bid, User } from "../api";
import { DetailSkeleton, StatusBadge } from "../components/ui";
import { formatCurrency, formatCountdown, formatRelativeTime, getAuctionTimeState } from "../lib";
import { useCountdown } from "../lib/useCountdown";
import { createSocket } from "../socket";

export default function AuctionDetailPage({ user }: { user: User | null }) {
  const { id } = useParams();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [amount, setAmount] = useState("");
  const [bidError, setBidError] = useState("");
  const [notice, setNotice] = useState("");
  const [highlight, setHighlight] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { now, formatted: countdownText, isExpired, isDanger } = useCountdown(auction?.endTime);

  function bidderLabel(bid: Pick<Bid, "userId" | "bidderName">) {
    return bid.bidderName || `Bidder ${bid.userId.slice(0, 12)}`;
  }

  const canManage = useMemo(() => {
    return Boolean(user && auction && (auction.ownerId === user.id || user.role === "ADMIN"));
  }, [auction, user]);

  const timeState = auction ? getAuctionTimeState(auction, now) : "waiting";

  const biddingClosed = !auction || auction.status !== "ACTIVE" || isExpired;

  const minBid = auction ? auction.currentPrice + 1 : 1;
  const quickAmounts = useMemo(() => {
    if (!auction) return [];
    const base = auction.currentPrice;
    const increments = [1, 5, 10, 25, 50, 100].filter((inc) => inc <= base * 0.5 || inc <= 10);
    return increments.slice(0, 4).map((inc) => base + inc);
  }, [auction?.currentPrice]);

  function validateBid(value: string): string {
    if (!value) return "";
    const num = Number(value);
    if (isNaN(num)) return "Enter a valid number";
    if (num <= (auction?.currentPrice || 0)) return `Bid must be above ${formatCurrency(auction?.currentPrice || 0)}`;
    return "";
  }

  async function refresh() {
    if (!id) return;
    try {
      const [auctionData, bidData] = await Promise.all([
        apiRequest<Auction>(`/auctions/${id}`),
        apiRequest<Bid[]>(`/bids/auction/${id}`)
      ]);
      setAuction(auctionData);
      setBids(bidData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [id]);

  useEffect(() => {
    if (!id) return;
    const socket = createSocket();
    socket.emit("join_auction_room", id);
    socket.on("new_bid", (bid: Bid) => {
      setBids((current) => [{ ...bid, id: `${bid.userId}-${bid.createdAt}` }, ...current]);
      setAuction((current) => current ? { ...current, currentPrice: bid.amount, winnerId: bid.userId, winnerName: bid.bidderName } : current);
      setNotice(`${bidderLabel(bid)} bid ${formatCurrency(Number(bid.amount))}`);
      setHighlight(true);
      setTimeout(() => setHighlight(false), 900);
    });
    socket.on("auction_started", (updated: Auction) => { setAuction(updated); setNotice("Auction is now live!"); });
    socket.on("auction_ended", (updated: Auction) => {
      setAuction(updated);
      setNotice("Auction has ended.");
      if (user && updated.winnerId === user.id) {
        setTimeout(() => {
          import("canvas-confetti").then(({ default: confetti }) => {
            confetti({ particleCount: 200, spread: 90, origin: { y: 0.55 } });
          }).catch(() => {});
        }, 300);
      }
    });
    return () => { socket.emit("leave_auction_room", id); socket.disconnect(); };
  }, [id]);

  async function placeBid(event: FormEvent) {
    event.preventDefault();
    setBidError("");
    setNotice("");

    const validation = validateBid(amount);
    if (validation) { setBidError(validation); return; }

    setSubmitting(true);
    try {
      await apiRequest("/bids", { method: "POST", body: JSON.stringify({ auctionId: id, amount: Number(amount) }) });
      setAmount("");
      await refresh();
    } catch (err: any) {
      setBidError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateLifecycle(action: "start" | "end") {
    const updated = await apiRequest<Auction>(`/auctions/${id}/${action}`, { method: "PATCH" });
    setAuction(updated);
  }

  if (loading) return <DetailSkeleton />;
  if (error) return <div className="error">{error}</div>;
  if (!auction) return <div className="card empty-state">Auction not found.</div>;

  return (
    <section className="auction-detail">
      {notice && <div className="toast"><Bell size={18} /> {notice}</div>}

      <div className="auction-hero">
        <div className="auction-hero-image">
          {auction.imageUrl ? <img src={auction.imageUrl} alt={auction.title} /> : <ImageIcon size={52} />}
        </div>
        <div className="auction-hero-copy">
          <div className="hero-status-row">
            <p className="eyebrow">Auction room</p>
            <StatusBadge status={auction.status} size="lg" />
          </div>
          <h1>{auction.title}</h1>
          <p className="muted">{auction.description}</p>
          <div className="hero-stats">
            <span><TrendingUp size={17} /> {bids.length} bid{bids.length !== 1 ? "s" : ""}</span>
            <span><ShieldCheck size={17} /> {auction.ownerName || auction.ownerId.slice(0, 8)}</span>
            <span className={isDanger || timeState === "ending-soon" ? "time-danger" : ""}>
              <Timer size={17} /> {timeState === "ended" ? "Ended" : timeState === "waiting" ? "Not started" : countdownText}
            </span>
          </div>
        </div>
      </div>

      <div className="detail-grid">
        {/* Current Bid / Leader Panel */}
        <div className={`card price-panel ${highlight ? "pulse" : ""}`}>
          <div className="metric-label"><Gavel size={18} /> Current price</div>
          <strong className="price-display">{formatCurrency(auction.currentPrice)}</strong>
          <div className="countdown-bar">
            <Timer size={16} />
            <span className={isDanger || timeState === "ending-soon" ? "time-danger" : ""}>
              {timeState === "ended" ? "Auction ended" : timeState === "waiting" ? "Waiting to start" : countdownText}
            </span>
          </div>
          <div className="winner-strip">
            <Crown size={18} />
            <span>{auction.winnerId ? `Leading: ${auction.winnerName || auction.winnerId.slice(0, 12)}` : "No leading bidder yet"}</span>
          </div>
        </div>

        {/* Timing & Controls */}
        <div className="card">
          <div className="metric-label"><Clock size={18} /> Auction timing</div>
          <div className="detail-list">
            <span>Status</span><strong>{timeState === "ending-soon" ? "Ending soon" : auction.status}</strong>
            <span>Started</span><strong>{auction.startTime ? new Date(auction.startTime).toLocaleString() : "Not started"}</strong>
            <span>{auction.status === "ENDED" ? "Ended" : "Deadline"}</span><strong>{auction.endTime ? new Date(auction.endTime).toLocaleString() : "Not scheduled"}</strong>
            <span>Duration</span><strong>{auction.durationMinutes} minutes</strong>
          </div>
          {canManage && (
            <div className="button-row lifecycle-controls">
              <button className="secondary-button" disabled={auction.status !== "DRAFT"} onClick={() => updateLifecycle("start")}>
                <Radio size={16} /> Start auction
              </button>
              <button className="danger-button" disabled={auction.status === "ENDED"} onClick={() => updateLifecycle("end")}>
                End auction
              </button>
            </div>
          )}
        </div>

        {/* Bid Form */}
        <div className="card bid-panel bid-panel-sticky">
          {user ? (
            <form onSubmit={placeBid}>
              <div>
                <h2>Place your bid</h2>
                <p className="muted">{biddingClosed ? "Bidding is closed for this auction." : `Minimum bid: ${formatCurrency(minBid)}`}</p>
              </div>
              {!biddingClosed && (
                <div className="quick-bids">
                  {quickAmounts.map((amt) => (
                    <button key={amt} type="button" className="quick-bid-btn" onClick={() => { setAmount(String(amt)); setBidError(""); }}>
                      {formatCurrency(amt)}
                    </button>
                  ))}
                </div>
              )}
              <input
                type="number"
                min={minBid}
                step="1"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setBidError(""); }}
                placeholder={`${minBid}`}
                disabled={biddingClosed}
              />
              {bidError && <span className="field-error">{bidError}</span>}
              <button className="primary-button" disabled={biddingClosed || submitting || !amount}>
                {submitting ? <span className="btn-spinner" /> : <Send size={18} />}
                {submitting ? "Placing bid..." : "Place bid"}
              </button>
            </form>
          ) : (
            <div className="bid-auth-cta">
              <Lock size={24} />
              <h2>Sign in to bid</h2>
              <p className="muted">Create a free account to place bids, track auctions, and receive real-time notifications.</p>
              <div className="button-row">
                <Link className="primary-button" to="/login">Sign in</Link>
                <Link className="secondary-button" to="/register">Create account</Link>
              </div>
            </div>
          )}
        </div>

        {/* Live Bid Feed */}
        <div className="card history-panel">
          <div className="section-title-row">
            <h2>Live bid feed</h2>
            <span><Radio size={16} /> Real-time</span>
          </div>
          <div className="history-list">
            {bids.map((bid, i) => (
              <div key={bid.id} className={`history-item ${i === 0 ? "history-item-latest" : ""}`}>
                <strong>{formatCurrency(Number(bid.amount))}</strong>
                <span className="bidder-name">{bidderLabel(bid)}</span>
                <small className="bid-time">{formatRelativeTime(bid.createdAt)}</small>
              </div>
            ))}
            {!bids.length && <p className="muted">No bids yet. Be the first to bid!</p>}
          </div>
        </div>

        {/* Winner Panel */}
        {auction.status === "ENDED" && (
          <div className="card winner-panel">
            <Crown size={24} />
            <div>
              <h2>{auction.winnerId ? "Winner confirmed" : "Auction ended without bids"}</h2>
              <p className="muted">
                {auction.winnerId
                  ? `${auction.winnerName || auction.winnerId} won at ${formatCurrency(auction.currentPrice)}.`
                  : "No user placed a valid bid before the auction ended."}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
