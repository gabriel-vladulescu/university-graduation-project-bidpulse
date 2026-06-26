interface StatusBadgeProps {
  status: "DRAFT" | "ACTIVE" | "ENDED" | string;
  size?: "sm" | "md" | "lg";
}

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const sizeClass = size === "lg" ? "large" : size === "sm" ? "small" : "";
  return (
    <span className={`status-pill status-${status.toLowerCase()} ${sizeClass}`.trim()}>
      {status}
    </span>
  );
}
