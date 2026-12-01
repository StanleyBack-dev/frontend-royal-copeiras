import type { ReactNode } from "react";
import type { Tone } from "@/design-system/components/Badge";
import { cn } from "@/design-system/utils/cn";

type NoticeTone = Extract<Tone, "danger" | "warning">;

const tones: Record<NoticeTone, string> = {
  danger: "border-danger-border bg-danger-soft text-danger",
  warning: "border-warning-border bg-warning-soft text-warning",
};

type NoticeProps = {
  tone: NoticeTone;
  title?: string;
  children: ReactNode;
  className?: string;
};

// Something the person has to know before going on.
export function Notice({ tone, title, children, className }: NoticeProps) {
  return (
    <div className={cn("rounded-lg border px-4 py-3", tones[tone], className)}>
      {title ? <p className="text-[13px] font-semibold">{title}</p> : null}
      <div className={cn("text-sm text-fg", title && "mt-1")}>{children}</div>
    </div>
  );
}
