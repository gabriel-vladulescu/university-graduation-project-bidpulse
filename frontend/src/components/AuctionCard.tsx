import { Clock, Crown, Gavel, Star, Timer, TrendingUp, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Auction, CATEGORY_LABELS } from "../api";
import { formatCurrency, formatCountdown, getAuctionTimeState } from "../lib";
import StatusBadge from "./ui/StatusBadge";

const PLACEHOLDER_GRADIENTS = [
  "linear-gradient(135deg, #4426d9 0%, #7c5df5 100%)",
  "linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%)",
  "linear-gradient(135deg, #059669 0%, #34d399 100%)",
  "linear-gradient(135deg, #d946ef 0%, #a855f7 100%)",
  "linear-gradient(135deg, #f59e0b 0%, #fb923c 100%)",
  "linear-gradient(135deg, #ef4444 0%, #f97316 100%)",
];

function placeholderGradient(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = ((hash << 5) - hash) + title.charCodeAt(i);
  return PLACEHOLDER_GRADIENTS[Math.abs(hash) % PLACEHOLDER_GRADIENTS.length];
}

interface AuctionCardProps {
  auction: Auction;
  bidCount?: number;
  now?: number;
  isWatched?: boolean;
  onToggleWatch?: (id: string, e: React.MouseEvent) => void;
}

export default function AuctionCard({ auction, bidCount = 0, now = Date.now(), isWatched, onToggleWatch }: AuctionCardProps) {
  const timeState = getAuctionTimeState(auction, now);
  const countdown = auction.endTime ? formatCountdown(auction.endTime, now) : null;
  const ownerLabel = auction.ownerName || `User ${auction.ownerId.slice(0, 8)}`;
  const leaderLabel = auction.winnerName || (auction.winnerId ? `User ${auction.winnerId.slice(0, 8)}` : null);

  return (
    <div className="auction-card-wrapper">
      <Link to={`/auctions/${auction.id}`} className={`auction-card auction-card-${auction.status.toLowerCase()} ${timeState === "ending-soon" ? "auction-card-urgent" : ""}`}>
        <div className="auction-image">
          {auction.imageUrl ? (
            <img src={auction.imageUrl} alt={auction.title} onError={(e) => { e.currentTarget.style.display = "none"; (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove("hidden"); }} />
          ) : null}
          <div className={`auction-image-fallback ${auction.imageUrl ? "hidden" : ""}`} style={{ background: placeholderGradient(auction.title) }}>
            <span className="auction-image-letter">{auction.title.charAt(0)}</span>
          </div>
          <StatusBadge status={auction.status} size="sm" />
        </div>
        <div className="auction-card-body">
          <div className="card-head">
            <Gavel size={18} />
            <h2>{auction.title}</h2>
          </div>
          {auction.category && auction.category !== "OTHER" && (
            <span className="category-chip">{CATEGORY_LABELS[auction.category]}</span>
          )}
          <p className="card-description">{auction.description}</p>
          <div className="auction-price-row">
            <div>
              <span className="metric-label small">Current price</span>
              <strong>{formatCurrency(auction.currentPrice)}</strong>
            </div>
            <span className="bid-count"><TrendingUp size={15} /> {bidCount} bid{bidCount !== 1 ? "s" : ""}</span>
          </div>
          <div className="auction-card-footer">
            <span><UserRound size={14} /> {ownerLabel}</span>
            {timeState === "live" || timeState === "ending-soon" ? (
              <span className={`card-time ${timeState === "ending-soon" ? "time-urgent" : ""}`}>
                <Timer size={14} /> {countdown}
              </span>
            ) : timeState === "ended" && leaderLabel ? (
              <span className="card-winner"><Crown size={14} /> {leaderLabel}</span>
            ) : (
              <span><Clock size={14} /> {auction.status === "DRAFT" ? "Not started" : "Ended"}</span>
            )}
          </div>
        </div>
      </Link>
      {onToggleWatch && (
        <button
          className={`watchlist-btn ${isWatched ? "watchlist-btn-active" : ""}`}
          onClick={(e) => onToggleWatch(auction.id, e)}
          title={isWatched ? "Remove from watchlist" : "Add to watchlist"}
        >
          <Star size={16} />
        </button>
      )}
    </div>
  );
}
