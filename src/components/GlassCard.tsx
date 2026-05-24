import { type ReactNode } from "react";
import { clsx } from "clsx";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: "light" | "default" | "heavy";
  delay?: number;
}

export default function GlassCard({
  children,
  className,
  variant = "default",
  delay = 0,
}: GlassCardProps) {
  const variantClass = {
    light: "glass-light",
    default: "glass",
    heavy: "glass-heavy",
  }[variant];

  return (
    <div
      className={clsx(variantClass, "p-6", className)}
      style={{
        animationDelay: `${delay}ms`,
        animation: delay > 0 ? `fadeInUp 0.6s ease-out ${delay}ms both` : undefined,
      }}
    >
      {children}
    </div>
  );
}