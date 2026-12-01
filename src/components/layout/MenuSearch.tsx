import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { cn, inputClasses } from "@/design-system";
import type { NavigationItem } from "@/router/navigation";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

interface MenuSearchProps {
  /** The pages the person can open. */
  items: NavigationItem[];
  className?: string;
}

// "Procurar menus…" in the top bar: type part of a page name and jump to it.
export default function MenuSearch({ items, className }: MenuSearchProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState("");

  const term = normalize(query.trim());
  const matches = term
    ? items.filter((item) => normalize(item.label).includes(term))
    : [];

  function go(href: string) {
    setQuery("");
    navigate(href);
  }

  return (
    <div
      className={cn("relative", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setQuery("");
      }}
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-soft"
      />
      <input
        type="search"
        role="combobox"
        aria-label="Procurar menus"
        aria-controls={listId}
        aria-expanded={matches.length > 0}
        placeholder="Procurar menus…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && matches[0]) go(matches[0].href);
          if (event.key === "Escape") setQuery("");
        }}
        className={cn(inputClasses, "!pl-9")}
      />
      {matches.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 z-50 mt-1 w-full overflow-hidden rounded-md border border-border bg-surface py-1 shadow-pop"
        >
          {matches.map((item) => (
            <li key={item.id} role="option" aria-selected={false}>
              <button
                type="button"
                // Safari doesn't focus buttons on tap: keep the focus (and
                // the list) until the click.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => go(item.href)}
                className="flex min-h-11 w-full items-center gap-2 px-4 text-left text-sm text-muted hover:bg-surface-muted hover:text-fg"
              >
                <item.icon aria-hidden className="size-4 text-brand-ink" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
