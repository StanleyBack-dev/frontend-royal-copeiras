import { useState } from "react";
import { Copy, Link2, MessageCircle } from "lucide-react";
import { Button, Modal } from "@/design-system";
import type { GeneratedPublicIntakeCode } from "@/api/public-intake/schema";
import { publicFormRoutePaths } from "@/router";
import { formatDateTimeDisplay } from "@/utils/format";
import { publicIntakeUiCopy } from "../model/messages";

interface GeneratedCodeDialogProps {
  issued: GeneratedPublicIntakeCode;
  leadName?: string;
  leadPhone?: string;
  onClose: () => void;
}

function buildFormUrl(): string {
  return `${window.location.origin}${publicFormRoutePaths.requestBudget}`;
}

function buildShareMessage(
  issued: GeneratedPublicIntakeCode,
  leadName?: string,
): string {
  const greeting = leadName
    ? `Olá, ${leadName}! Tudo bem? 😊`
    : "Olá! Tudo bem? 😊";

  return (
    `${greeting}\n\n` +
    `Preparamos um formulário rápido pra você nos contar os detalhes do seu evento e já começarmos seu orçamento 📝\n\n` +
    `🔗 *Link:* ${buildFormUrl()}\n` +
    `🔑 *Código de acesso:* ${issued.code}\n\n` +
    `Esse código é de uso único e válido até ${formatDateTimeDisplay(issued.expiresAt)}.\n\n` +
    `Qualquer dúvida, estou à disposição!\n\n` +
    `Royal Copeiras`
  );
}

export default function GeneratedCodeDialog({
  issued,
  leadName,
  leadPhone,
  onClose,
}: GeneratedCodeDialogProps) {
  const [copied, setCopied] = useState(false);
  const formUrl = buildFormUrl();
  const shareMessage = buildShareMessage(issued, leadName);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable; the message is still visible to copy by hand
    }
  }

  function handleShareWhatsApp() {
    const digits = (leadPhone || "").replace(/\D/g, "");
    const normalized = digits
      ? digits.startsWith("55")
        ? digits
        : `55${digits}`
      : "";

    // With no known phone (generated outside a lead's context), omit the
    // number so WhatsApp lets the operator pick who to send it to.
    const target = normalized
      ? `https://wa.me/${normalized}`
      : "https://wa.me/";

    window.open(`${target}?text=${encodeURIComponent(shareMessage)}`, "_blank");
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={publicIntakeUiCopy.generateDialog.title}
      icon={<Link2 aria-hidden className="size-[18px]" />}
      footer={
        <>
          <Button
            variant="secondary"
            icon={<Copy aria-hidden className="size-4" />}
            onClick={() => void handleCopy()}
          >
            {copied
              ? publicIntakeUiCopy.success.copied
              : publicIntakeUiCopy.generateDialog.copyMessage}
          </Button>
          <Button
            icon={<MessageCircle aria-hidden className="size-4" />}
            onClick={handleShareWhatsApp}
          >
            {publicIntakeUiCopy.generateDialog.shareWhatsApp}
          </Button>
        </>
      }
    >
      <p>{publicIntakeUiCopy.generateDialog.description}</p>
      <dl className="mt-4 flex flex-col gap-4">
        <div>
          <dt className="text-[13px] font-semibold text-fg">
            {publicIntakeUiCopy.generateDialog.linkLabel}
          </dt>
          <dd className="mt-1 break-all rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-fg">
            {formUrl}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div>
            <dt className="text-[13px] font-semibold text-fg">
              {publicIntakeUiCopy.generateDialog.codeLabel}
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tracking-widest text-fg">
              {issued.code}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-semibold text-fg">
              {publicIntakeUiCopy.generateDialog.expiresAtLabel}
            </dt>
            <dd className="mt-1 text-sm text-fg">
              {formatDateTimeDisplay(issued.expiresAt)}
            </dd>
          </div>
        </div>
      </dl>
    </Modal>
  );
}
