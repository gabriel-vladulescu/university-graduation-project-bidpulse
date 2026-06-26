import { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: number | string;
  label: string;
  variant?: "default" | "success" | "warning" | "accent";
}

export default function StatCard({ icon: Icon, value, label, variant = "default" }: StatCardProps) {
  return (
    <div className={`card stat-card stat-card-${variant}`}>
      <Icon size={22} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
