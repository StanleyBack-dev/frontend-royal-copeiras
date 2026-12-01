import { Crown } from "lucide-react";
import { cn } from "@/design-system";

/** The crown mark. */
export function BrandMark({ className = "size-10" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-brand text-brand-fg",
        className,
      )}
    >
      <Crown className="size-1/2" />
    </span>
  );
}

/** The name, on the dark chrome. */
export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span className="text-lg font-extrabold leading-none tracking-[0.14em] text-chrome-fg">
        ROYAL
      </span>
      <span className="mt-1 text-[10px] font-semibold leading-none tracking-[0.34em] text-brand">
        COPEIRAS
      </span>
    </span>
  );
}
