import { Activity, Filter, Gavel, Plus, Search, Star, TrendingUp, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, AUCTION_CATEGORIES, CATEGORY_LABELS, Auction, Bid, User } from "../api";
import AuctionCard from "../components/AuctionCard";
import { AuctionCardSkeleton, EmptyState, PageHeader, StatCard } from "../components/ui";
import { StatusFilter, SortMode, useAuctionFilters, useWatchlist } from "../lib";

export default function AuctionsPage({ user }: { user: User | null }) {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [bidCounts, setBidCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());
  const [showWatched, setShowWatched] = useState(false);

  const { filters, filtered, stats, hasActiveFilters, updateFilter, clearFilters } = useAuctionFilters(auctions, bidCounts);
  const { isWatched, toggle, watchedIds, count: watchedCount } = useWatchlist();

  const displayedAuctions = showWatched ? filtered.filter((a) => watchedIds.has(a.id)) : filtered;

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    setError("");
    apiRequest<Auction[]>("/auctions")
      .then(async (data) => {
        setAuctions(data);
        const counts = await Promise.all(
          data.map(async (auction) => {
            const bids = await apiRequest<Bid[]>(`/bids/auction/${auction.id}`);
            return [auction.id, bids.length] as const;
          })
        );
        setBidCounts(Object.fromEntries(counts));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <PageHeader
        eyebrow="Marketplace"
        title="Live auctions"
        actions={user ? <Link className="primary-button" to="/create-auction"><Plus size={18} /> New auction</Link> : undefined}
      />

      <div className="stats-row">
        <StatCard icon={Gavel} value={stats.total} label="Total auctions" />
        <StatCard icon={Activity} value={stats.active} label="Active now" variant="success" />
        <StatCard icon={TrendingUp} value={stats.draft} label="Drafts" variant="accent" />
        <StatCard icon={Filter} value={stats.ended} label="Ended" />
      </div>

      <div className="category-row">
        <button className={`category-btn ${filters.category === "ALL" ? "active" : ""}`} onClick={() => updateFilter("category", "ALL")}>All</button>
        {AUCTION_CATEGORIES.map((cat) => (
          <button key={cat} className={`category-btn ${filters.category === cat ? "active" : ""}`} onClick={() => updateFilter("category", cat)}>
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="filter-panel">
        <div className="filter-row">
          <label className="search-field">
            <Search size={18} />
            <input value={filters.query} placeholder="Search auctions..." onChange={(e) => updateFilter("query", e.target.value)} />
          </label>
          <div className="status-tabs">
            {(["ALL", "DRAFT", "ACTIVE", "ENDED"] as StatusFilter[]).map((option) => (
              <button key={option} className={filters.status === option ? "active" : ""} onClick={() => updateFilter("status", option)}>
                {option === "ALL" ? "All" : option[0] + option.slice(1).toLowerCase()}
                {option !== "ALL" && <span className="tab-count">{option === "ACTIVE" ? stats.active : option === "DRAFT" ? stats.draft : stats.ended}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <label>
            Min price
            <input type="number" min="0" value={filters.minPrice} placeholder="0" onChange={(e) => updateFilter("minPrice", e.target.value)} />
          </label>
          <label>
            Max price
            <input type="number" min="0" value={filters.maxPrice} placeholder="Any" onChange={(e) => updateFilter("maxPrice", e.target.value)} />
          </label>
          <label>
            Sort by
            <select value={filters.sortMode} onChange={(e) => updateFilter("sortMode", e.target.value as SortMode)}>
              <option value="newest">Newest first</option>
              <option value="highest">Highest price</option>
              <option value="ending-soon">Ending soon</option>
              <option value="most-bids">Most bids</option>
            </select>
          </label>
        </div>
        <div className="filter-bar">
          <div className="filter-bar-left">
            <span className="filter-count"><Filter size={16} /> {displayedAuctions.length} result{displayedAuctions.length !== 1 ? "s" : ""}</span>
            <button className={`watchlist-toggle ${showWatched ? "active" : ""}`} onClick={() => setShowWatched(!showWatched)}>
              <Star size={15} /> {watchedCount > 0 ? `Watched (${watchedCount})` : "Watched"}
            </button>
          </div>
          <div className="filter-bar-right">
            {(hasActiveFilters || showWatched) && (
              <button className="ghost-button clear-filters" onClick={() => { clearFilters(); setShowWatched(false); }}><X size={14} /> Clear filters</button>
            )}
          </div>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="grid">
          <AuctionCardSkeleton />
          <AuctionCardSkeleton />
          <AuctionCardSkeleton />
          <AuctionCardSkeleton />
          <AuctionCardSkeleton />
          <AuctionCardSkeleton />
        </div>
      ) : displayedAuctions.length > 0 ? (
        <div className="grid">
          {displayedAuctions.map((auction) => (
            <AuctionCard
              key={auction.id}
              auction={auction}
              bidCount={bidCounts[auction.id] || 0}
              now={now}
              isWatched={isWatched(auction.id)}
              onToggleWatch={(id, e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}
            />
          ))}
        </div>
      ) : showWatched ? (
        <EmptyState
          icon={Star}
          title="No watched auctions"
          description="Click the star on any auction card to add it to your watchlist."
          actionLabel="Browse all"
          onAction={() => setShowWatched(false)}
        />
      ) : hasActiveFilters ? (
        <EmptyState
          icon={Search}
          title="No auctions match these filters"
          description="Try adjusting your search query, status filter, or price range."
          actionLabel="Clear all filters"
          onAction={clearFilters}
        />
      ) : (
        <EmptyState
          icon={Gavel}
          title="No auctions yet"
          description="Be the first to create an auction and start selling."
          actionLabel={user ? "Create auction" : undefined}
          actionTo={user ? "/create-auction" : undefined}
        />
      )}
    </section>
  );
}

