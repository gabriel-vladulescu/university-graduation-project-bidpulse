import { LucideIcon } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: LucideIcon;
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function Button({
  variant = "primary",
  icon: Icon,
  loading,
  size = "md",
  children,
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  const variantClass = `${variant}-button`;
  const sizeClass = size !== "md" ? `btn-${size}` : "";

  return (
    <button
      className={`${variantClass} ${sizeClass} ${className}`.trim()}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="btn-spinner" />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : 18} />
      ) : null}
      {children}
    </button>
  );
}
