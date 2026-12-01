import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/design-system";
import type { NavigationSection } from "@/router/navigation";
import type { ActiveView } from "@/types/views";

interface SidebarGroupProps {
  section: NavigationSection;
  open: boolean;
  onToggle: () => void;
  activeView: ActiveView;
  /** Icon rail (collapsed desktop sidebar). */
  collapsed: boolean;
  onNavigate: () => void;
}

// A group of the sidebar: a header that folds its pages in and out. On the
// icon rail there is no room for the pages: the header is the group's icon,
// opening its first page.
export default function SidebarGroup({
  section,
  open,
  onToggle,
  activeView,
  collapsed,
  onNavigate,
}: SidebarGroupProps) {
  const Icon = section.icon;
  const current = section.items.some((item) => item.id === activeView);
  const panelId = `nav-group-${section.id}`;

  return (
    <div>
      <Link
        to={section.items[0].href}
        onClick={onNavigate}
        title={section.label}
        aria-label={section.label}
        className={cn(
          "hidden min-h-10 w-full items-center justify-center rounded-full transition-colors",
          collapsed && "lg:flex",
          current
            ? "bg-brand text-brand-fg"
            : "text-chrome-subtle hover:bg-chrome-hover hover:text-chrome-fg",
        )}
      >
        <Icon aria-hidden className="size-[18px]" />
      </Link>

      <div className={cn(collapsed && "lg:hidden")}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className={cn(
            "group flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 text-sm font-semibold transition-colors lg:min-h-10 lg:text-[13px]",
            current && !open
              ? "text-chrome-fg"
              : "text-chrome-muted hover:bg-chrome-hover hover:text-chrome-fg",
          )}
        >
          <Icon
            aria-hidden
            className={cn(
              "size-[18px] shrink-0",
              current
                ? "text-brand"
                : "text-chrome-subtle group-hover:text-brand",
            )}
          />
          <span className="flex-1 truncate text-left">{section.label}</span>
          <ChevronRight
            aria-hidden
            className={cn(
              "size-4 shrink-0 text-chrome-subtle transition-transform",
              open && "rotate-90",
            )}
          />
        </button>
        {open ? (
          <ul
            id={panelId}
            className="mb-1 ml-[25px] mt-0.5 space-y-0.5 border-l border-chrome-line pl-3"
          >
            {section.items.map((item) => {
              const active = item.id === activeView;

              return (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors lg:min-h-9 lg:text-[13px]",
                      active
                        ? "bg-brand text-brand-fg"
                        : "text-chrome-muted hover:bg-chrome-hover hover:text-chrome-fg",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
