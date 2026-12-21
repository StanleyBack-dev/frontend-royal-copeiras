import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import BottomTabs from "../components/layout/BottomTabs";
import LogoutDialog from "../components/layout/LogoutDialog";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { cn } from "../design-system";
import { useAuthSession } from "../features/auth/context/useAuthSession";
import { useScrollLock } from "../hooks/layout/useScrollLock";
import { useSidebarCollapsed } from "../hooks/layout/useSidebarCollapsed";
import {
  accountNavigation,
  flattenNavigation,
  getActiveView,
  getVisibleNavigation,
  mainNavigation,
  tabNavigation,
  viewTitles,
} from "./navigation";

/** Tabs of the phone's bottom bar: five still fit a 360px-wide screen. */
const TAB_COUNT = 5;

export default function AppLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { session, hasPageAccess } = useAuthSession();
  const { collapsed, toggleCollapsed } = useSidebarCollapsed();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const activeView = useMemo(() => getActiveView(pathname), [pathname]);

  useScrollLock(mobileOpen);

  useEffect(() => {
    setMobileOpen(false);
    // A new page starts at its top; going back keeps the browser's position.
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  useEffect(() => {
    document.title = `${viewTitles[activeView].title} | Royal Copeiras`;
  }, [activeView]);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  if (!session) return null;

  const entries = getVisibleNavigation(mainNavigation, hasPageAccess);
  const accountItems = accountNavigation.filter((item) =>
    hasPageAccess(item.id),
  );
  const tabs = tabNavigation
    .filter((item) => hasPageAccess(item.id))
    .slice(0, TAB_COUNT);

  function openLogout() {
    setMobileOpen(false);
    setLogoutOpen(true);
  }

  return (
    <div className="min-h-dvh bg-bg">
      <Sidebar
        user={session.user}
        entries={entries}
        accountItems={accountItems}
        activeView={activeView}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={openLogout}
      />

      <div
        className={cn(
          "flex min-h-dvh min-w-0 flex-col transition-[margin] duration-200",
          collapsed ? "lg:ml-[76px]" : "lg:ml-64",
        )}
      >
        <Topbar
          user={session.user}
          searchableItems={[...flattenNavigation(entries), ...accountItems]}
          menuOpen={mobileOpen}
          onOpenMenu={() => setMobileOpen(true)}
        />
        {/* Bottom padding on phones: room for the tab bar. */}
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 overflow-x-clip px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <Outlet />
        </main>
      </div>

      <BottomTabs items={tabs} activeView={activeView} />
      <LogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </div>
  );
}
