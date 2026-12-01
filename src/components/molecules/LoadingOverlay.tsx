import { Spinner } from "@/design-system";

interface LoadingOverlayProps {
  open: boolean;
  label?: string;
}

export default function LoadingOverlay({
  open,
  label = "Carregando...",
}: LoadingOverlayProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-3 rounded-lg bg-surface px-6 py-4 text-sm font-semibold text-fg shadow-pop">
        <Spinner className="text-brand" label={label} />
        <span aria-hidden>{label}</span>
      </div>
    </div>
  );
}
