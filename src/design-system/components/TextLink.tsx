import type { ReactNode } from "react";
import { Link } from "react-router-dom";

// A link inside a text or a list cell (the linked contract, the lead...).
export function TextLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="font-semibold text-brand-ink underline underline-offset-4 hover:text-fg"
    >
      {children}
    </Link>
  );
}
