import type { ReactNode } from "react";
import { Badge } from "@/design-system";

export type StatusBadgeTone = "neutral" | "warning" | "success" | "danger";

interface StatusBadgeProps {
  label: ReactNode;
  tone?: StatusBadgeTone;
  className?: string;
}

export default function StatusBadge({
  label,
  tone = "neutral",
  className,
}: StatusBadgeProps) {
  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  );
}
