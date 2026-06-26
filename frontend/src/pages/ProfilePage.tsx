import { Bell, Crown, Gavel, LogOut, Mail, Radio, ShieldCheck, TrendingUp, Trophy, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, Auction, Bid, NotificationItem, User } from "../api";
import { EmptyState, PageHeader, StatCard } from "../components/ui";
import { formatCurrency, formatRelativeTime } from "../lib";

type EnrichedBid = Bid & { auction?: Auction };
type ActivityGroup = "leading" | "active" | "won" | "lost";

export default function ProfilePage({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [bids, setBids] = useState<EnrichedBid[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeGroup, setActiveGroup] = useState<ActivityGroup | "all">("all");

  useEffect(() => {
    async function loadProfileData() {
      const [bidData, notificationData] = await Promise.all([
        apiRequest<Bid[]>(`/bids/user/${user.id}`),
        apiRequest<NotificationItem[]>("/notifications")
      ]);

      const uniqueAuctionIds = Array.from(new Set(bidData.map((bid) => bid.auctionId)));
      const auctionPairs = await Promise.all(
        uniqueAuctionIds.map(async (auctionId) => {
          const auction = await apiRequest<Auction>(`/auctions/${auctionId}`);
          return [auctionId, auction] as const;
        })
      );
      const auctionMap = Object.fromEntries(auctionPairs);

      setBids(bidData.map((bid) => ({ ...bid, auction: auctionMap[bid.auctionId] })));
      setNotifications(notificationData);
      setLoading(false);
    }
    loadProfileData().catch(() => setLoading(false));
  }, [user.id]);

  const activeBidCount = useMemo(() => bids.filter((b) => b.auction?.status === "ACTIVE").length, [bids]);
  const leadingCount = useMemo(() => {
    const seen = new Set<string>();
    return bids.filter((b) => {
      if (seen.has(b.auctionId)) return false;
      seen.add(b.auctionId);
      return b.auction?.winnerId === user.id && b.auction?.status === "ACTIVE";
    }).length;
  }, [bids, user.id]);
  const wonCount = useMemo(() => {
    const seen = new Set<string>();
    return bids.filter((b) => {
      if (seen.has(b.auctionId)) return false;
      seen.add(b.auctionId);
      return b.auction?.winnerId === user.id && b.auction?.status === "ENDED";
    }).length;
  }, [bids, user.id]);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  function getBidState(bid: EnrichedBid): ActivityGroup {
    if (!bid.auction) return "lost";
    if (bid.auction.status === "ENDED" && bid.auction.winnerId === user.id) return "won";
    if (bid.auction.status === "ACTIVE" && bid.auction.winnerId === user.id) return "leading";
    if (bid.auction.status === "ACTIVE") return "active";
    return "lost";
  }

  const filteredBids = useMemo(() => {
    if (activeGroup === "all") return bids;
    return bids.filter((b) => getBidState(b) === activeGroup);
  }, [bids, activeGroup, user.id]);

  function stateLabel(bid: EnrichedBid): { text: string; className: string } {
    const state = getBidState(bid);
    switch (state) {
      case "leading": return { text: "Leading", className: "badge-leading" };
      case "won": return { text: "Won", className: "badge-won" };
      case "active": return { text: "Active", className: "badge-active" };
      case "lost": return { text: "Ended", className: "badge-ended" };
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-hero">
        <div className="profile-avatar"><UserRound size={40} /></div>
        <div>
          <p className="eyebrow">My account</p>
          <h1>{user.fullName}</h1>
          <div className="profile-meta">
            <span><Mail size={16} /> {user.email}</span>
            <span><ShieldCheck size={16} /> {user.role}</span>
          </div>
        </div>
        <button className="danger-button" onClick={onLogout}><LogOut size={18} /> Logout</button>
      </div>

      <div className="profile-stats">
        <StatCard icon={TrendingUp} value={bids.length} label="Total bids" />
        <StatCard icon={Radio} value={activeBidCount} label="Active bids" variant="accent" />
        <StatCard icon={Crown} value={leadingCount} label="Currently leading" variant="success" />
        <StatCard icon={Trophy} value={wonCount} label="Auctions won" variant="warning" />
        <StatCard icon={Bell} value={unreadCount} label="Unread alerts" />
      </div>

      <div className="card profile-panel">
        <div className="section-title-row">
          <h2>Bidding activity</h2>
          <Link className="secondary-button" to="/notifications"><Bell size={16} /> Notifications</Link>
        </div>

        <div className="status-tabs">
          {([["all", "All"], ["leading", "Leading"], ["active", "Active"], ["won", "Won"], ["lost", "Ended"]] as const).map(([key, label]) => (
            <button key={key} className={activeGroup === key ? "active" : ""} onClick={() => setActiveGroup(key as any)}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="muted">Loading your activity...</p>
        ) : filteredBids.length > 0 ? (
          <div className="profile-bid-list">
            {filteredBids.map((bid) => {
              const state = stateLabel(bid);
              return (
                <Link key={bid.id} to={`/auctions/${bid.auctionId}`} className="profile-bid-row">
                  <Gavel size={18} />
                  <div>
                    <strong>{bid.auction?.title || "Auction"}</strong>
                    <span>{formatRelativeTime(bid.createdAt)}</span>
                  </div>
                  <span className={`bid-state-badge ${state.className}`}>{state.text}</span>
                  <strong>{formatCurrency(Number(bid.amount))}</strong>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Gavel}
            title={activeGroup === "all" ? "No bids yet" : `No ${activeGroup} bids`}
            description={activeGroup === "all" ? "Place your first bid on an active auction." : "Try a different filter to see your bidding activity."}
            actionLabel={activeGroup === "all" ? "Browse auctions" : undefined}
            actionTo={activeGroup === "all" ? "/auctions" : undefined}
          />
        )}
      </div>
    </section>
  );
}
