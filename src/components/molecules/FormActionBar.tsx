import type { ReactNode } from "react";

// The foot of a form: cancel and save, always in sight while the form scrolls
// (above the tab bar on phones). On phones the two share the row.
export default function FormActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 mt-6 grid auto-cols-fr grid-flow-col gap-2 rounded-lg border border-border bg-surface/95 p-3 shadow-pop backdrop-blur-md sm:flex sm:justify-end lg:bottom-4">
      {children}
    </div>
  );
}
