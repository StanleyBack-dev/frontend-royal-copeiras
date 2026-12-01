import type { ReactNode } from "react";
import { Card, cn, type Tone } from "@/design-system";

type StatCardTone = Extract<Tone, "brand" | "accent" | "success" | "danger">;

interface StatCardProps {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: StatCardTone;
  children?: ReactNode;
  className?: string;
}

const tones: Record<StatCardTone, string> = {
  brand: "bg-brand-soft text-brand-ink",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
};

/** A number of the business, with its context. */
export default function StatCard({
  icon,
  label,
  value,
  sub,
  tone = "brand",
  children,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("flex flex-col p-4 sm:p-5", className)}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium leading-5 text-muted">{label}</p>
        {icon ? (
          <span
            aria-hidden
            className={cn(
              "hidden size-9 shrink-0 place-items-center rounded-md sm:grid",
              tones[tone],
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="break-words text-lg font-bold tabular-nums tracking-tight text-fg sm:text-2xl">
        {value}
      </p>
      {sub ? <p className="mt-1 text-xs leading-4 text-muted">{sub}</p> : null}
      {children ? <div className="mt-auto pt-2">{children}</div> : null}
    </Card>
  );
}
