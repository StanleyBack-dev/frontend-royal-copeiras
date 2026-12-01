import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Card, cn } from "@/design-system";

interface AccordionSectionProps {
  title: string;
  description?: string;
  stepNumber?: number;
  isOpen: boolean;
  onToggle: () => void;
  hasError?: boolean;
  children: ReactNode;
  className?: string;
}

export default function AccordionSection({
  title,
  description,
  stepNumber,
  isOpen,
  onToggle,
  hasError = false,
  children,
  className,
}: AccordionSectionProps) {
  const panelId = useId();

  return (
    <Card className={className}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5"
      >
        {stepNumber ? (
          <span
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold",
              hasError
                ? "bg-danger text-white"
                : isOpen
                  ? "bg-brand text-brand-fg"
                  : "bg-surface-sunken text-muted",
            )}
          >
            {stepNumber}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-fg">
            {title}
          </span>
          {description ? (
            <span className="mt-0.5 block text-[13px] leading-5 text-muted">
              {description}
            </span>
          ) : null}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 shrink-0 text-soft transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen ? (
        <div
          id={panelId}
          className="border-t border-border px-4 py-4 sm:px-5 sm:py-5"
        >
          {children}
        </div>
      ) : null}
    </Card>
  );
}
