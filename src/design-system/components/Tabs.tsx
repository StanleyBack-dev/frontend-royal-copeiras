import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/design-system/utils/cn";
import { tabId, tabPanelId } from "@/design-system/utils/tab-ids";

export type TabItem<TKey extends string = string> = {
  key: TKey;
  label: string;
  /** Short text after the label, e.g. "3/5". */
  counter?: string;
  /** Marks a tab that holds a field to fix. */
  hasError?: boolean;
  /** Marks a tab with changes not saved yet. */
  hasPending?: boolean;
};

type TabsProps<TKey extends string> = {
  /** Shared with the panels (`TabPanel baseId`), e.g. from `useId()`. */
  id: string;
  label: string;
  items: TabItem<TKey>[];
  active: TKey;
  onChange: (key: TKey) => void;
  /** Keeps the bar in sight while the page scrolls (under the top bar). */
  sticky?: boolean;
  className?: string;
};

// Tab bar following the WAI-ARIA tabs pattern: ←/→ move, Home/End jump. On
// phones it scrolls sideways, keeps the active tab in view and shows an arrow
// on each side that still hides tabs.
export function Tabs<TKey extends string>({
  label,
  items,
  active,
  onChange,
  sticky = false,
  className,
  id: baseId,
}: TabsProps<TKey>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    // 1px of slack: fractional widths never reach the exact end.
    const left = list.scrollLeft > 1;
    const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 1;
    setOverflow((current) =>
      current.left === left && current.right === right
        ? current
        : { left, right },
    );
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure, items.length]);

  useEffect(() => {
    const tab = listRef.current?.querySelector<HTMLElement>(
      `[data-key="${active}"]`,
    );
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  function scrollBy(direction: -1 | 1) {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({
      left: direction * Math.max(list.clientWidth * 0.6, 120),
      behavior: "smooth",
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = items.findIndex((item) => item.key === active);
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next < 0) return;

    event.preventDefault();
    onChange(items[next].key);
    listRef.current
      ?.querySelector<HTMLElement>(`[data-key="${items[next].key}"]`)
      ?.focus();
  }

  return (
    <div
      className={cn(
        "-mx-4 border-b border-chrome-line bg-chrome px-2 shadow-pop sm:mx-0 sm:rounded-xl sm:border sm:px-1.5",
        sticky && "sticky top-[calc(4rem+env(safe-area-inset-top))] z-20",
        className,
      )}
    >
      <div className="relative">
        {overflow.left ? (
          <ScrollArrow side="left" onClick={() => scrollBy(-1)} />
        ) : null}
        <div
          ref={listRef}
          role="tablist"
          aria-label={label}
          onKeyDown={handleKeyDown}
          onScroll={measure}
          className="flex gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const selected = item.key === active;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                id={tabId(baseId, item.key)}
                data-key={item.key}
                aria-selected={selected}
                aria-controls={tabPanelId(baseId, item.key)}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(item.key)}
                className={cn(
                  "relative flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors",
                  selected
                    ? "bg-brand text-brand-fg"
                    : "text-chrome-muted hover:bg-chrome-hover hover:text-chrome-fg",
                )}
              >
                {item.label}
                {item.counter ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                      selected
                        ? "bg-brand-fg/15 text-brand-fg"
                        : "bg-chrome-hover text-chrome-fg",
                    )}
                  >
                    {item.counter}
                  </span>
                ) : null}
                {item.hasError ? (
                  <span
                    className="size-2 rounded-full bg-danger"
                    aria-label="com pendência"
                  />
                ) : item.hasPending ? (
                  <span
                    className="size-2 rounded-full bg-warning"
                    aria-label="alterado"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
        {overflow.right ? (
          <ScrollArrow side="right" onClick={() => scrollBy(1)} />
        ) : null}
      </div>
    </div>
  );
}

/**
 * Arrow over one end of the bar, on a fade, shown only while tabs hide on that
 * side. Out of the tab order: the arrow keys already move between tabs.
 */
function ScrollArrow({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onClick}
      aria-label={side === "left" ? "Ver abas anteriores" : "Ver mais abas"}
      className={cn(
        "absolute inset-y-0 z-10 flex w-11 items-center text-brand",
        side === "left"
          ? "left-0 justify-start bg-gradient-to-r from-chrome via-chrome/90 to-transparent"
          : "right-0 justify-end bg-gradient-to-l from-chrome via-chrome/90 to-transparent",
      )}
    >
      <span className="grid size-7 place-items-center rounded-full border border-chrome-line bg-chrome-top shadow-sm">
        <Icon aria-hidden className="size-4" />
      </span>
    </button>
  );
}

type TabPanelProps = {
  baseId: string;
  tabKey: string;
  active: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Panel of a tab. Hidden panels stay mounted, so drafts and loaded data
 * survive switching tabs.
 */
export function TabPanel({
  baseId,
  tabKey,
  active,
  children,
  className,
}: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      id={tabPanelId(baseId, tabKey)}
      aria-labelledby={tabId(baseId, tabKey)}
      hidden={!active}
      // `hidden` alone loses to a display class (flex, grid) on the panel.
      className={cn(className, !active && "hidden")}
    >
      {children}
    </div>
  );
}
