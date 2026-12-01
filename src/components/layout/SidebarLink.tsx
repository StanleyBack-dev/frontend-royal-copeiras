import { Link } from "react-router-dom";
import { cn } from "@/design-system";
import type { NavigationItem } from "@/router/navigation";

interface SidebarLinkProps {
  item: NavigationItem;
  active: boolean;
  /** Icon rail (collapsed desktop sidebar). */
  collapsed?: boolean;
  onNavigate: () => void;
}

export default function SidebarLink({
  item,
  active,
  collapsed = false,
  onNavigate,
}: SidebarLinkProps) {
  const Icon = item.icon;

  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 text-sm font-semibold transition-colors lg:min-h-10 lg:text-[13px]",
        collapsed && "lg:justify-center lg:px-0",
        active
          ? "bg-brand text-brand-fg"
          : "text-chrome-muted hover:bg-chrome-hover hover:text-chrome-fg",
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-[18px] shrink-0",
          active
            ? "text-brand-fg"
            : "text-chrome-subtle group-hover:text-brand",
        )}
      />
      <span className={cn("flex-1 truncate", collapsed && "lg:sr-only")}>
        {item.label}
      </span>
    </Link>
  );
}
