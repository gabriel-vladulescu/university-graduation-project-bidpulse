import { Bell, Check, CheckCheck, Filter, Gavel, Trophy, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, NotificationItem } from "../api";
import { EmptyState, PageHeader } from "../components/ui";
import { formatRelativeTime } from "../lib";

type NotifFilter = "all" | "unread" | "read";
type TypeFilter = "all" | "OUTBID" | "AUCTION_WON" | "AUCTION_STARTED";

function notificationIcon(type: string) {
  switch (type) {
    case "OUTBID": return TrendingUp;
    case "AUCTION_WON": return Trophy;
    case "AUCTION_STARTED": return Gavel;
    default: return Bell;
  }
}

function notificationLabel(type: string) {
  const labels: Record<string, string> = {
    OUTBID: "Outbid",
    AUCTION_WON: "Won",
    AUCTION_STARTED: "Started",
  };
  return labels[type] || type;
}

export default function NotificationsPage({ onChange }: { onChange?: () => void }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [readFilter, setReadFilter] = useState<NotifFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [markingAll, setMarkingAll] = useState(false);

  async function load() {
    const data = await apiRequest<NotificationItem[]>("/notifications");
    setNotifications(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function markRead(id: string) {
    await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
    await load();
    onChange?.();
    window.dispatchEvent(new Event("bidpulse-notification"));
  }

  async function markAllRead() {
    setMarkingAll(true);
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(unread.map((n) => apiRequest(`/notifications/${n.id}/read`, { method: "PATCH" })));
    await load();
    onChange?.();
    window.dispatchEvent(new Event("bidpulse-notification"));
    setMarkingAll(false);
  }

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === "unread" && n.read) return false;
      if (readFilter === "read" && !n.read) return false;
      if (typeFilter !== "all" && n.type !== typeFilter) return false;
      return true;
    });
  }, [notifications, readFilter, typeFilter]);

  function renderNotification(notification: NotificationItem) {
    const Icon = notificationIcon(notification.type);
    return (
      <div key={notification.id} className={`card notification ${notification.read ? "" : "unread"}`}>
        <div className="notification-icon-wrap"><Icon size={20} /></div>
        <div className="notification-body">
          <strong>{notification.message}</strong>
          <p>
            <span className={`notif-type-badge notif-type-${notification.type.toLowerCase()}`}>
              {notificationLabel(notification.type)}
            </span>
            {" "}&middot;{" "}
            {formatRelativeTime(notification.createdAt)}
          </p>
        </div>
        <div className="notification-actions">
          {notification.auctionId && <Link className="secondary-button" to={`/auctions/${notification.auctionId}`}>View</Link>}
          {!notification.read && (
            <button className="ghost-button" onClick={() => markRead(notification.id)} title="Mark as read">
              <Check size={16} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <section>
      <PageHeader
        eyebrow="Alerts"
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}` : "All caught up"}
        actions={
          unreadCount > 0 ? (
            <button className="secondary-button" onClick={markAllRead} disabled={markingAll}>
              <CheckCheck size={16} /> {markingAll ? "Marking..." : "Mark all read"}
            </button>
          ) : undefined
        }
      />

      <div className="notification-filters">
        <div className="status-tabs">
          {([["all", "All"], ["unread", "Unread"], ["read", "Read"]] as const).map(([key, label]) => (
            <button key={key} className={readFilter === key ? "active" : ""} onClick={() => setReadFilter(key)}>
              {label}
              {key === "unread" && unreadCount > 0 && <span className="tab-count">{unreadCount}</span>}
            </button>
          ))}
        </div>
        <div className="status-tabs">
          {([["all", "All types"], ["OUTBID", "Outbid"], ["AUCTION_WON", "Won"], ["AUCTION_STARTED", "Started"]] as const).map(([key, label]) => (
            <button key={key} className={typeFilter === key ? "active" : ""} onClick={() => setTypeFilter(key as TypeFilter)}>
              {label}
            </button>
          ))}
        </div>
        <span className="filter-count"><Filter size={14} /> {filtered.length}</span>
      </div>

      {loading ? (
        <div className="card empty-state">Loading notifications...</div>
      ) : filtered.length > 0 ? (
        <div className="notification-list">
          {filtered.map(renderNotification)}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You'll receive alerts when you're outbid, when auctions start, and when you win."
          actionLabel="Browse auctions"
          actionTo="/auctions"
        />
      ) : (
        <EmptyState
          icon={Filter}
          title="No notifications match this filter"
          description="Try selecting a different filter combination."
        />
      )}
    </section>
  );
}
