const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const AUCTION_CATEGORIES = ["ELECTRONICS", "FASHION", "ART", "COLLECTIBLES", "VEHICLES", "SPORTS", "HOME", "OTHER"] as const;
export type AuctionCategory = typeof AUCTION_CATEGORIES[number];

export const CATEGORY_LABELS: Record<AuctionCategory, string> = {
  ELECTRONICS: "Electronics",
  FASHION: "Fashion",
  ART: "Art",
  COLLECTIBLES: "Collectibles",
  VEHICLES: "Vehicles",
  SPORTS: "Sports",
  HOME: "Home",
  OTHER: "Other",
};

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: string;
};

export type Auction = {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  startingPrice: number;
  currentPrice: number;
  durationMinutes: number;
  status: "DRAFT" | "ACTIVE" | "ENDED";
  category?: AuctionCategory | null;
  ownerId: string;
  ownerName?: string | null;
  winnerId?: string | null;
  winnerName?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  createdAt: string;
};

export type Bid = {
  id: string;
  auctionId: string;
  userId: string;
  bidderName?: string | null;
  amount: number;
  createdAt: string;
};

export type NotificationItem = {
  id: string;
  userId: string;
  auctionId?: string | null;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export function getToken() {
  return localStorage.getItem("bidpulse_token");
}

export function setToken(token: string) {
  localStorage.setItem("bidpulse_token", token);
}

export function clearToken() {
  localStorage.removeItem("bidpulse_token");
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function uploadAuctionImage(file: File): Promise<{ imageUrl: string }> {
  const token = getToken();
  const form = new FormData();
  form.append("image", file);

  const response = await fetch(`${API_URL}/auctions/images`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: form
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Image upload failed");
  }

  return data;
}
