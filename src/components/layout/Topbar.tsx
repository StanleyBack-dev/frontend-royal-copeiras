import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import type { AuthSessionResponse } from "@/api/auth/schema";
import { Avatar } from "@/design-system";
import { routePaths, type NavigationItem } from "@/router/navigation";
import MenuSearch from "./MenuSearch";

interface TopbarProps {
  user: AuthSessionResponse["user"];
  searchableItems: NavigationItem[];
  menuOpen: boolean;
  onOpenMenu: () => void;
}

export default function Topbar({
  user,
  searchableItems,
  menuOpen,
  onOpenMenu,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* From lg up the account is in the sidebar. */}
        <Link
          to={routePaths.profile}
          aria-label="Perfil da empresa"
          className="shrink-0 rounded-full transition-opacity hover:opacity-80 lg:hidden"
        >
          <Avatar name={user.name} src={user.urlAvatar} />
        </Link>
        <MenuSearch
          items={searchableItems}
          className="min-w-0 flex-1 sm:max-w-sm"
        />
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menu"
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
          className="ml-auto grid size-11 shrink-0 place-items-center rounded-full bg-brand text-brand-fg transition-colors hover:bg-brand-hover lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
      </div>
    </header>
  );
}
