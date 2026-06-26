import { Auction } from "../api";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const date = new Date(dateString).getTime();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(dateString).toLocaleDateString();
}

export function formatCountdown(endTime: string | null | undefined, now: number): string {
  if (!endTime) return "—";

  const remainingMs = new Date(endTime).getTime() - now;
  if (remainingMs <= 0) return "Ended";

  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function getAuctionTimeState(auction: Auction, now: number): "waiting" | "live" | "ending-soon" | "ended" {
  if (auction.status === "ENDED") return "ended";
  if (auction.status === "DRAFT") return "waiting";
  if (!auction.endTime) return "live";

  const remainingMs = new Date(auction.endTime).getTime() - now;
  if (remainingMs <= 0) return "ended";
  if (remainingMs <= 5 * 60 * 1000) return "ending-soon";
  return "live";
}

export function getAuctionStatusLabel(auction: Auction, now: number): string {
  const state = getAuctionTimeState(auction, now);
  switch (state) {
    case "waiting": return "Waiting to start";
    case "live": return "Live";
    case "ending-soon": return "Ending soon";
    case "ended": return "Ended";
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ${minutes % 60 > 0 ? `${minutes % 60}m` : ""}`.trim();
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  return `${days}d${hours > 0 ? ` ${hours}h` : ""}`;
}
