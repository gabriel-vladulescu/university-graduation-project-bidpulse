import { useEffect, useState } from "react";
import { formatCountdown } from "./format";

export function useCountdown(endTime: string | null | undefined) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!endTime) return;

    const end = new Date(endTime).getTime();
    if (end <= Date.now()) return;

    const interval = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= end) {
        window.clearInterval(interval);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [endTime]);

  const remaining = endTime ? Math.max(0, new Date(endTime).getTime() - now) : 0;
  const isExpired = endTime ? new Date(endTime).getTime() <= now : false;
  const isDanger = remaining > 0 && remaining <= 5 * 60 * 1000;
  const formatted = formatCountdown(endTime, now);

  return { now, remaining, isExpired, isDanger, formatted };
}
