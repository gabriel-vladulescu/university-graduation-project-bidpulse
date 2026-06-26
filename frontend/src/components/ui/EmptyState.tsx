import { LucideIcon, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="empty-state-card">
      <Icon size={40} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {actionLabel && actionTo && (
        <Link className="primary-button" to={actionTo}>{actionLabel}</Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button className="primary-button" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}
