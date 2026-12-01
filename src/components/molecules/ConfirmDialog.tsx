import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button, Modal } from "@/design-system";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      icon={
        variant === "warning" ? (
          <AlertTriangle aria-hidden className="size-5" />
        ) : undefined
      }
      footer={
        <>
          <Button variant="cancel" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      {open ? description : null}
    </Modal>
  );
}
