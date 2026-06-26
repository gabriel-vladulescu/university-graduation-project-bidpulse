import { useMemo, useState } from "react";
import { Auction } from "../api";

export type StatusFilter = "ALL" | "DRAFT" | "ACTIVE" | "ENDED";
export type SortMode = "newest" | "highest" | "ending-soon" | "most-bids";

interface FilterState {
  query: string;
  status: StatusFilter;
  category: string;
  minPrice: string;
  maxPrice: string;
  sortMode: SortMode;
}

const defaultFilters: FilterState = {
  query: "",
  status: "ALL",
  category: "ALL",
  minPrice: "",
  maxPrice: "",
  sortMode: "newest",
};

export function useAuctionFilters(auctions: Auction[], bidCounts: Record<string, number>) {
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const hasActiveFilters = filters.query !== "" || filters.status !== "ALL" || filters.minPrice !== "" || filters.maxPrice !== "" || filters.category !== "ALL";

  function updateFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(defaultFilters);
  }

  const filtered = useMemo(() => {
    const normalizedQuery = filters.query.trim().toLowerCase();
    const minimum = filters.minPrice ? Number(filters.minPrice) : null;
    const maximum = filters.maxPrice ? Number(filters.maxPrice) : null;

    return auctions
      .filter((auction) => {
        const matchesQuery = !normalizedQuery ||
          auction.title.toLowerCase().includes(normalizedQuery) ||
          auction.description.toLowerCase().includes(normalizedQuery);
        const matchesStatus = filters.status === "ALL" || auction.status === filters.status;
        const matchesCategory = filters.category === "ALL" || auction.category === filters.category;
        const matchesMin = minimum === null || auction.currentPrice >= minimum;
        const matchesMax = maximum === null || auction.currentPrice <= maximum;
        return matchesQuery && matchesStatus && matchesCategory && matchesMin && matchesMax;
      })
      .sort((a, b) => {
        switch (filters.sortMode) {
          case "highest":
            return b.currentPrice - a.currentPrice;
          case "ending-soon": {
            const endA = a.endTime ? new Date(a.endTime).getTime() : Infinity;
            const endB = b.endTime ? new Date(b.endTime).getTime() : Infinity;
            return endA - endB;
          }
          case "most-bids":
            return (bidCounts[b.id] || 0) - (bidCounts[a.id] || 0);
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [auctions, bidCounts, filters]);

  const stats = useMemo(() => ({
    total: auctions.length,
    active: auctions.filter((a) => a.status === "ACTIVE").length,
    draft: auctions.filter((a) => a.status === "DRAFT").length,
    ended: auctions.filter((a) => a.status === "ENDED").length,
  }), [auctions]);

  return { filters, filtered, stats, hasActiveFilters, updateFilter, clearFilters };
}
