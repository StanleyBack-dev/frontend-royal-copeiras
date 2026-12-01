import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/design-system/utils/cn";
import {
  inputClasses,
  labelClasses,
} from "@/design-system/utils/field-classes";

export type ComboboxOption = {
  value: string;
  label: string;
  description?: string;
};

type ComboboxProps = {
  label: string;
  /** What an empty field means ("Todos", "Todas"). */
  placeholder?: string;
  options: ComboboxOption[];
  /** Selected value (null = nothing selected). */
  value: string | null;
  onSelect: (value: string | null) => void;
  /** The selection can be emptied with the "x" (default). */
  clearable?: boolean;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
};

// Lowercase without accents, so "torre" finds "Tórre" and "bloco a" "Bloco A".
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    // Runs of spaces become one (\s: a stray "s" used to turn into a space).
    .replace(/\s+/g, " ")
    .trim();

// Searchable select following the WAI-ARIA combobox pattern: type to narrow
// the list, ↑/↓ to move, Enter to pick, Esc to close.
export function Combobox({
  label,
  placeholder,
  options: allOptions,
  value,
  onSelect,
  clearable = true,
  emptyText = "Nenhum resultado",
  disabled = false,
  className,
}: ComboboxProps) {
  const id = useId();
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const options = text.trim()
    ? allOptions.filter((option) =>
        normalize(`${option.label} ${option.description ?? ""}`).includes(
          normalize(text),
        ),
      )
    : allOptions;
  const selectedLabel = allOptions.find(
    (option) => option.value === value,
  )?.label;

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Bring the opened list into view (phones: it may open near the bottom
  // of the screen, under the keyboard).
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() =>
      listRef.current?.parentElement?.scrollIntoView({ block: "nearest" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // Keep the highlighted option visible while navigating with the keyboard.
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function openList() {
    if (disabled) return;
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setActiveIndex(-1);
    setText("");
  }

  function choose(next: string | null) {
    close();
    inputRef.current?.blur();
    if (next !== value) onSelect(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        openList();
        setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, 0));
        break;
      case "Enter":
        if (open && activeIndex >= 0 && options[activeIndex]) {
          event.preventDefault();
          choose(options[activeIndex].value);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          close();
        }
        break;
    }
  }

  const inputValue = open ? text : (selectedLabel ?? "");
  const activeId =
    open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <label htmlFor={id} className={labelClasses}>
        {label}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-soft"
          aria-hidden
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          placeholder={selectedLabel ?? placeholder}
          value={inputValue}
          onFocus={openList}
          onClick={openList}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setText(event.target.value);
            setActiveIndex(-1);
            openList();
          }}
          className={cn(
            inputClasses,
            "truncate !pl-9 !pr-11",
            selectedLabel && !open && "font-medium",
          )}
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
          {value && clearable && !disabled ? (
            <button
              type="button"
              aria-label={`Limpar ${label}`}
              onClick={() => choose(null)}
              className="grid size-9 place-items-center rounded-full text-soft hover:bg-surface-muted hover:text-fg"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : (
            // The arrow opens and closes the list (the field itself only
            // opens it: clicking it again keeps the typing going).
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={open ? "Fechar a lista" : "Abrir a lista"}
              aria-controls={listId}
              aria-expanded={open}
              // Keep the focus where it is: focusing the field reopens it.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (open) {
                  close();
                  inputRef.current?.blur();
                } else {
                  inputRef.current?.focus();
                  openList();
                }
              }}
              className="grid size-9 place-items-center rounded-full text-soft hover:bg-surface-muted hover:text-fg disabled:pointer-events-none"
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  open && "rotate-180",
                )}
                aria-hidden
              />
            </button>
          )}
        </div>
      </div>

      {open ? (
        <div className="absolute z-40 mt-1.5 w-full scroll-mb-24 overflow-hidden rounded-md border border-border bg-surface shadow-pop">
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-[min(18rem,50dvh)] touch-pan-y overflow-y-auto overscroll-contain py-1"
          >
            {options.length === 0 ? (
              <li className="px-3 py-6 text-center text-sm text-muted">
                {emptyText}
              </li>
            ) : (
              options.map((option, index) => {
                const selected = option.value === value;

                return (
                  <li
                    key={option.value}
                    id={`${id}-option-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={selected}
                    onPointerDown={(event) => {
                      // The mouse keeps the focus; touch must stay free to
                      // scroll the list.
                      if (event.pointerType === "mouse") event.preventDefault();
                    }}
                    onClick={() => choose(option.value)}
                    onPointerMove={() => setActiveIndex(index)}
                    className={cn(
                      "flex min-h-11 cursor-pointer flex-col justify-center px-3 py-1.5 text-sm text-fg sm:min-h-9",
                      index === activeIndex && "bg-surface-muted",
                      selected && "bg-brand-soft font-semibold text-brand-ink",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {option.description ? (
                      <span className="truncate text-xs font-normal text-muted">
                        {option.description}
                      </span>
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
