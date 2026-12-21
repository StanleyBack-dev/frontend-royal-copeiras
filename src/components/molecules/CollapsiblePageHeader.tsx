import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/design-system";

interface CollapsiblePageHeaderProps {
  /** Main line, always in sight (e.g. the customer's name). */
  title: string;
  /** Short context beside the title, always in sight (e.g. the status). */
  badge?: ReactNode;
  /** What the open header shows. */
  children: ReactNode;
  /** At the end of the line, always in sight (e.g. "back"). */
  action?: ReactNode;
  defaultOpen?: boolean;
}

// The head of a record's page folded into one line, closed by default, so the
// content below starts higher on the phone. Tapping the line shows the rest.
export default function CollapsiblePageHeader({
  title,
  badge,
  children,
  action,
  defaultOpen = false,
}: CollapsiblePageHeaderProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <header className="mb-3 rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex items-center gap-2 p-2 pl-3">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={contentId}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md text-left"
        >
          <ChevronDown
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-brand-ink transition-transform duration-200",
              open && "rotate-180",
            )}
          />
          {/* Closed: one line. Open: the full name, wrapped. */}
          <h1
            className={cn(
              "min-w-0 text-base font-bold tracking-tight text-fg sm:text-lg",
              open ? "break-words" : "truncate",
            )}
          >
            {title}
          </h1>
          {badge ? <span className="shrink-0">{badge}</span> : null}
        </button>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div
        id={contentId}
        hidden={!open}
        className="border-t border-border px-4 py-4"
      >
        {children}
      </div>
    </header>
  );
}
