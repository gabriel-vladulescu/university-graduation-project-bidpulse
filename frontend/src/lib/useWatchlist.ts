import { useState } from "react";

const STORAGE_KEY = "bidpulse_watchlist";

function readWatchlist(): Set<string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return new Set(stored ? JSON.parse(stored) : []);
  } catch {
    return new Set();
  }
}

function writeWatchlist(set: Set<string>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

export function useWatchlist() {
  const [watched, setWatched] = useState<Set<string>>(readWatchlist);

  function toggle(id: string) {
    setWatched((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      writeWatchlist(next);
      return next;
    });
  }

  return {
    isWatched: (id: string) => watched.has(id),
    toggle,
    watchedIds: watched,
    count: watched.size,
  };
}
