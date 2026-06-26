interface SkeletonProps {
  variant?: "text" | "card" | "image" | "circle";
  width?: string;
  height?: string;
  count?: number;
}

export default function Skeleton({ variant = "text", width, height, count = 1 }: SkeletonProps) {
  const items = Array.from({ length: count });

  return (
    <>
      {items.map((_, i) => (
        <div
          key={i}
          className={`skeleton skeleton-${variant}`}
          style={{ width, height }}
        />
      ))}
    </>
  );
}

export function AuctionCardSkeleton() {
  return (
    <div className="auction-card skeleton-card">
      <div className="skeleton skeleton-image" />
      <div className="auction-card-body">
        <Skeleton variant="text" width="70%" height="20px" />
        <Skeleton variant="text" width="100%" height="14px" count={2} />
        <div className="auction-price-row">
          <Skeleton variant="text" width="120px" height="30px" />
          <Skeleton variant="text" width="60px" height="24px" />
        </div>
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="detail-skeleton">
      <div className="skeleton skeleton-image" style={{ height: "320px", borderRadius: "8px" }} />
      <div style={{ display: "grid", gap: "12px", padding: "20px 0" }}>
        <Skeleton variant="text" width="60%" height="32px" />
        <Skeleton variant="text" width="100%" height="16px" count={3} />
      </div>
    </div>
  );
}
