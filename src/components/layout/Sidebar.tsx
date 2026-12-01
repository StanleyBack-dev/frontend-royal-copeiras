import { useState } from "react";
import { Link } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import type { AuthSessionResponse } from "@/api/auth/schema";
import { cn } from "@/design-system";
import {
  isNavigationSection,
  routePaths,
  type NavigationEntry,
  type NavigationItem,
  type NavigationSection,
} from "@/router/navigation";
import type { ActiveView } from "@/types/views";
import { BrandMark, BrandWordmark } from "./BrandLogo";
import SidebarAccount from "./SidebarAccount";
import SidebarGroup from "./SidebarGroup";
import SidebarLink from "./SidebarLink";

interface SidebarProps {
  user: AuthSessionResponse["user"];
  entries: NavigationEntry[];
  accountItems: NavigationItem[];
  activeView: ActiveView;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

// The espresso menu: fixed at the left from lg up (it collapses into an icon
// rail) and an off-canvas drawer on phones and tablets.
export default function Sidebar({
  user,
  entries,
  accountItems,
  activeView,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  // A group is open while its page is on the screen, unless folded by hand.
  const [folded, setFolded] = useState<Record<string, boolean>>({});

  const isOpen = (section: NavigationSection) =>
    folded[section.id] ?? section.items.some((item) => item.id === activeView);

  const toggle = (section: NavigationSection) =>
    setFolded((current) => ({ ...current, [section.id]: !isOpen(section) }));

  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? "Expandir menu" : "Recolher menu";

  return (
    <>
      <div
        aria-hidden
        onClick={onCloseMobile}
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="app-sidebar"
        aria-label="Menu"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col bg-chrome lg:visible lg:max-w-none lg:translate-x-0",
          "transition-[transform,width,visibility] duration-200",
          mobileOpen ? "translate-x-0" : "invisible -translate-x-full",
          collapsed ? "lg:w-[76px]" : "lg:w-64",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 px-5 pb-4 pt-[max(1.5rem,env(safe-area-inset-top))]",
            collapsed && "lg:flex-col lg:px-2",
          )}
        >
          <Link
            to={routePaths.dashboard}
            onClick={onCloseMobile}
            aria-label="Royal Copeiras, painel"
            className="flex min-w-0 flex-1 items-center gap-3"
          >
            <BrandMark />
            <BrandWordmark className={cn(collapsed && "lg:hidden")} />
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
            className="grid size-11 shrink-0 place-items-center rounded-full text-chrome-muted hover:bg-chrome-hover hover:text-chrome-fg lg:hidden"
          >
            <X aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            className="hidden size-8 shrink-0 place-items-center rounded-full text-chrome-subtle transition-colors hover:bg-chrome-hover hover:text-chrome-fg lg:grid"
          >
            <ToggleIcon aria-hidden className="size-[18px]" />
          </button>
        </div>

        {/* min-h-0 lets the menu scroll inside the space the footer leaves. */}
        <nav
          aria-label="Principal"
          className={cn(
            "chrome-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3",
            collapsed && "lg:px-3",
          )}
        >
          {entries.map((entry) =>
            isNavigationSection(entry) ? (
              <SidebarGroup
                key={entry.id}
                section={entry}
                open={isOpen(entry)}
                onToggle={() => toggle(entry)}
                activeView={activeView}
                collapsed={collapsed}
                onNavigate={onCloseMobile}
              />
            ) : (
              <SidebarLink
                key={entry.id}
                item={entry}
                active={entry.id === activeView}
                collapsed={collapsed}
                onNavigate={onCloseMobile}
              />
            ),
          )}
        </nav>

        <SidebarAccount
          user={user}
          items={accountItems}
          activeView={activeView}
          collapsed={collapsed}
          onNavigate={onCloseMobile}
          onLogout={onLogout}
        />
      </aside>
    </>
  );
}
