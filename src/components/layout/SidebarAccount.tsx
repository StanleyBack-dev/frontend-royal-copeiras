import { useState } from "react";
import { ChevronUp, LogOut } from "lucide-react";
import type { AuthSessionResponse } from "@/api/auth/schema";
import { appVersionLabel } from "@/config/build";
import { Avatar, cn } from "@/design-system";
import type { NavigationItem } from "@/router/navigation";
import type { ActiveView } from "@/types/views";
import SidebarLink from "./SidebarLink";

const GROUP_LABELS: Record<AuthSessionResponse["user"]["group"], string> = {
  USER: "Usuário",
  ADMIN: "Administrador",
  ADMIN_MASTER: "Administrador geral",
};

interface SidebarAccountProps {
  user: AuthSessionResponse["user"];
  items: NavigationItem[];
  activeView: ActiveView;
  collapsed: boolean;
  onNavigate: () => void;
  onLogout: () => void;
}

// The foot of the sidebar: the account card, whose menu opens above it. On
// the icon rail there is no room for a menu, so its items show directly.
export default function SidebarAccount({
  user,
  items,
  activeView,
  collapsed,
  onNavigate,
  onLogout,
}: SidebarAccountProps) {
  const [open, setOpen] = useState(false);
  const current = items.some((item) => item.id === activeView);

  function handleNavigate() {
    setOpen(false);
    onNavigate();
  }

  function handleLogout() {
    setOpen(false);
    onLogout();
  }

  return (
    <div
      className={cn(
        "shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3",
        collapsed && "lg:px-3",
      )}
    >
      {collapsed ? (
        <div className="hidden flex-col gap-1 lg:flex">
          {items.map((item) => (
            <SidebarLink
              key={item.id}
              item={item}
              active={item.id === activeView}
              collapsed
              onNavigate={onNavigate}
            />
          ))}
          <button
            type="button"
            onClick={onLogout}
            title="Sair"
            aria-label="Sair"
            className="flex min-h-10 w-full items-center justify-center rounded-full text-chrome-subtle transition-colors hover:bg-chrome-hover hover:text-chrome-fg"
          >
            <LogOut aria-hidden className="size-[18px]" />
          </button>
        </div>
      ) : null}

      <div
        className={cn(
          "rounded-lg border border-chrome-line bg-chrome-top",
          collapsed && "lg:hidden",
        )}
      >
        {open ? (
          <div className="flex flex-col gap-1 border-b border-chrome-line p-2">
            {items.map((item) => (
              <SidebarLink
                key={item.id}
                item={item}
                active={item.id === activeView}
                onNavigate={handleNavigate}
              />
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="group flex min-h-11 w-full items-center gap-3 rounded-full px-3.5 text-sm font-semibold text-chrome-muted transition-colors hover:bg-chrome-hover hover:text-chrome-fg lg:min-h-10 lg:text-[13px]"
            >
              <LogOut
                aria-hidden
                className="size-[18px] shrink-0 text-chrome-subtle group-hover:text-brand"
              />
              Sair
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={`Conta de ${user.name}`}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-chrome-hover",
            current && !open && "ring-1 ring-brand/60",
          )}
        >
          <Avatar name={user.name} src={user.urlAvatar} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-chrome-fg">
              {user.name}
            </span>
            <span className="block truncate text-[11px] text-chrome-subtle">
              {GROUP_LABELS[user.group]}
            </span>
          </span>
          <ChevronUp
            aria-hidden
            className={cn(
              "size-4 text-chrome-subtle transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      </div>
      <p
        className={cn(
          "mt-2 truncate text-center text-[11px] font-medium text-chrome-subtle",
          collapsed && "lg:hidden",
        )}
      >
        {appVersionLabel}
      </p>
    </div>
  );
}
