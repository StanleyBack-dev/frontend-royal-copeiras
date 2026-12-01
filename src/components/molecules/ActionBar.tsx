import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button, cn } from "@/design-system";

export interface ActionBarAction {
  key: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
  tone?: "default" | "danger";
}

interface ActionBarProps {
  primary?: ActionBarAction;
  secondary?: ActionBarAction[];
  className?: string;
}

// A record's next step and, behind "Mais ações", the others: a menu on larger
// screens, a sheet at the foot of the phone.
export default function ActionBar({
  primary,
  secondary = [],
  className,
}: ActionBarProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!primary && secondary.length === 0) {
    return null;
  }

  return (
    <div ref={root} className={cn("flex items-center gap-2", className)}>
      {primary ? (
        <Button
          className="flex-1 sm:flex-none"
          icon={primary.icon}
          onClick={primary.onClick}
          disabled={primary.disabled}
          title={primary.title}
        >
          {primary.label}
        </Button>
      ) : null}

      {secondary.length > 0 ? (
        <div className="relative">
          <Button
            variant="secondary"
            icon={<MoreHorizontal aria-hidden className="size-4" />}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((current) => !current)}
          >
            Mais ações
          </Button>

          {open ? (
            <>
              <div
                aria-hidden
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm sm:hidden"
              />
              <div
                id={menuId}
                role="menu"
                className={cn(
                  "z-50 overflow-hidden border border-border bg-surface shadow-pop",
                  "fixed inset-x-0 bottom-0 rounded-t-xl pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2",
                  "sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-1.5 sm:w-64 sm:rounded-md sm:py-1",
                )}
              >
                {secondary.map((action) => (
                  <button
                    key={action.key}
                    type="button"
                    role="menuitem"
                    disabled={action.disabled}
                    title={action.title}
                    onClick={() => {
                      setOpen(false);
                      action.onClick();
                    }}
                    className={cn(
                      "flex min-h-12 w-full items-center gap-3 px-5 text-left text-sm font-semibold transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10 sm:px-4",
                      action.tone === "danger"
                        ? "text-danger"
                        : "text-fg [&>svg]:text-brand-ink",
                    )}
                  >
                    {action.icon}
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
