import { Mail, Phone } from "lucide-react";

type ContactLinkProps = {
  type: "email" | "phone";
  value?: string | null;
};

// An e-mail or phone that opens the mail app or the dialer (one tap away on
// the phone).
export function ContactLink({ type, value }: ContactLinkProps) {
  if (!value) return <>-</>;

  const Icon = type === "email" ? Mail : Phone;
  const href =
    type === "email"
      ? `mailto:${value}`
      : `tel:${value.replace(/[^\d+]/g, "")}`;

  return (
    <a
      href={href}
      className="inline-flex max-w-full items-center gap-1.5 text-fg underline-offset-4 hover:text-brand-ink hover:underline"
    >
      <Icon aria-hidden className="size-3.5 shrink-0 text-brand-ink" />
      <span className="truncate">{value}</span>
    </a>
  );
}
