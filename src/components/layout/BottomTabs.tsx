import { Link } from "react-router-dom";
import { cn } from "@/design-system";
import type { NavigationItem } from "@/router/navigation";
import type { ActiveView } from "@/types/views";

const tabClasses =
  "flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[11px] font-semibold transition-colors";

const iconClasses =
  "grid h-8 w-14 place-items-center rounded-full transition-colors [&>svg]:size-5";

interface BottomTabsProps {
  items: NavigationItem[];
  activeView: ActiveView;
}

// The phone's shortcuts, within reach of the thumb: the most used pages. The
// whole menu opens from the top bar.
export default function BottomTabs({ items, activeView }: BottomTabsProps) {
  return (
    <nav
      aria-label="Atalhos"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      {items.map((item) => {
        const active = item.id === activeView;

        return (
          <Link
            key={item.id}
            to={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(tabClasses, active ? "text-fg" : "text-muted")}
          >
            <span
              className={cn(iconClasses, active && "bg-brand text-brand-fg")}
            >
              <item.icon aria-hidden />
            </span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
