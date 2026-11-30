import { useState } from "react";
import {
  closeContractWithoutSignature,
  generateContractPreviewPdf,
  sendContractEmail,
  sendContractSignatureRequest,
} from "../../../api/contracts/methods";
// keep shareWhatsApp simple: no signature creation here
import { getHttpErrorMessage } from "../../../api/shared/http-error";
import { useToast } from "../../../shared/toast/useToast";
import { renderBase64FileInWindow } from "../../../utils/file";
import { contractUiCopy } from "../model/messages";

interface UseContractPdfActionsParams {
  userId: string;
  contractId?: string;
  contractNumber?: string;
  onEmailSent?: () => void;
  onSignatureRequested?: () => void;
  onClosedWithoutSignature?: () => void;
}

function base64ToFile(
  base64: string,
  mimeType: string,
  fileName: string,
): File {
  const byteChars = atob(base64);
  const byteNumbers = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new File([byteNumbers], fileName, { type: mimeType });
}

export function useContractPdfActions({
  contractId,
  contractNumber,
  onEmailSent,
  onSignatureRequested,
  onClosedWithoutSignature,
}: UseContractPdfActionsParams) {
  const [previewing, setPreviewing] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingSignatureRequest, setSendingSignatureRequest] = useState(false);
  const [closingWithoutSignature, setClosingWithoutSignature] = useState(false);
  const [sharingWhatsApp, setSharingWhatsApp] = useState(false);
  const { showError, showSuccess } = useToast();

  async function preview() {
    if (!contractId) {
      showError(
        "Salve o contrato antes",
        "E necessario salvar antes de gerar preview.",
      );
      return null;
    }

    // Open the tab synchronously (still inside the click gesture) so the
    // browser does not treat it as a blocked pop-up after the await below.
    const previewWindow = window.open("about:blank", "_blank");
    if (!previewWindow) {
      showError(
        "Falha ao abrir preview em nova aba",
        "O navegador bloqueou a nova aba. Libere pop-ups para este site e tente novamente.",
      );
      return null;
    }

    setPreviewing(true);

    try {
      const pdf = await generateContractPreviewPdf({ idContracts: contractId });
      renderBase64FileInWindow(previewWindow, pdf.base64Content, pdf.mimeType);
      showSuccess(contractUiCopy.success.previewContract);
      return pdf;
    } catch (error) {
      previewWindow.close();
      const message = getHttpErrorMessage(
        error,
        contractUiCopy.errors.previewContractFallback,
      );
      showError(contractUiCopy.errors.previewContractFallback, message);
      return null;
    } finally {
      setPreviewing(false);
    }
  }

  async function sendEmail() {
    if (!contractId) {
      showError(
        "Salve o contrato antes",
        "E necessario salvar o contrato antes de enviar por e-mail.",
      );
      return;
    }

    setSendingEmail(true);

    try {
      await sendContractEmail(contractId);
      showSuccess("Prévia do contrato enviada por e-mail com sucesso");
      onEmailSent?.();
    } catch (error) {
      const message = getHttpErrorMessage(
        error,
        "Erro ao enviar o contrato por e-mail",
      );
      showError("Erro ao enviar por e-mail", message);
    } finally {
      setSendingEmail(false);
    }
  }

  async function sendSignatureRequest(): Promise<boolean> {
    if (!contractId) {
      showError(
        "Salve o contrato antes",
        "E necessario salvar o contrato antes de enviar para assinatura.",
      );
      return false;
    }

    setSendingSignatureRequest(true);
    try {
      await sendContractSignatureRequest(contractId);
      showSuccess("Contrato enviado para assinatura com sucesso");
      onSignatureRequested?.();
      return true;
    } catch (error) {
      const message = getHttpErrorMessage(
        error,
        "Erro ao enviar o contrato para assinatura",
      );
      showError("Erro ao enviar para assinatura", message);
      return false;
    } finally {
      setSendingSignatureRequest(false);
    }
  }

  async function closeWithoutSignature(): Promise<boolean> {
    if (!contractId) {
      showError(
        "Salve o contrato antes",
        "E necessario salvar o contrato antes de encerrar sem assinatura.",
      );
      return false;
    }

    setClosingWithoutSignature(true);
    try {
      await closeContractWithoutSignature(contractId);
      showSuccess("Contrato encerrado sem assinatura com sucesso");
      onClosedWithoutSignature?.();
      return true;
    } catch (error) {
      const message = getHttpErrorMessage(
        error,
        "Erro ao encerrar contrato sem assinatura",
      );
      showError("Erro ao encerrar contrato", message);
      return false;
    } finally {
      setClosingWithoutSignature(false);
    }
  }

  async function shareWhatsApp(
    leadName: string,
    phone: string,
  ): Promise<"shared" | "fallback" | null> {
    if (!contractId) {
      showError(
        "Salve o contrato antes",
        "E necessario salvar o contrato antes de compartilhar.",
      );
      return null;
    }

    setSharingWhatsApp(true);

    try {
      const pdf = await generateContractPreviewPdf({ idContracts: contractId });

      if (!pdf) return null;

      const fileName = `contrato-${contractNumber || contractId}.pdf`;
      const file = base64ToFile(pdf.base64Content, pdf.mimeType, fileName);

      const shareText =
        `Olá, ${leadName}! Tudo bem? 😊\n\n` +
        `Estou enviando em anexo o contrato para sua análise 📎\n\n` +
        `📄 *Contrato:* ${contractNumber}\n\n` +
        `Se tiver qualquer dúvida, fico à disposição! 💬\n\n` +
        `Atenciosamente,\n` +
        `Royal Copeiras`;

      const canShare =
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });

      const digits = phone.replace(/\D/g, "");
      const normalized = digits.startsWith("55") ? digits : `55${digits}`;

      if (canShare) {
        // WhatsApp's Android share target silently drops the attached file
        // when the Web Share payload combines `files` with `text` in the
        // same call — it only keeps whichever one it picks up. Sharing the
        // file alone is what reliably arrives as an actual attachment; the
        // message is delivered separately via a wa.me deep link straight
        // into the lead's chat, pre-filled and ready to send, instead of
        // relying on the user noticing a toast and pasting it manually.
        await navigator.share({ files: [file] });

        window.open(
          `https://wa.me/${normalized}?text=${encodeURIComponent(shareText)}`,
          "_blank",
        );
        showSuccess(
          "PDF compartilhado com sucesso",
          "Mensagem pronta no WhatsApp — é só enviar.",
        );

        return "shared";
      }

      const fallbackText =
        `Ola, ${leadName}! Temos um contrato para voce.\n` +
        `Contrato: ${contractNumber || ""}\n` +
        `Acesse seu e-mail para visualizar o documento completo.`;
      window.open(
        `https://wa.me/${normalized}?text=${encodeURIComponent(fallbackText)}`,
        "_blank",
      );
      showSuccess(
        "PDF nao pode ser anexado neste navegador. Mensagem enviada via link.",
      );
      return "fallback";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return null;
      }
      const message = getHttpErrorMessage(error, "Erro ao compartilhar o PDF");
      showError("Erro ao compartilhar", message);
      return null;
    } finally {
      setSharingWhatsApp(false);
    }
  }

  return {
    preview,
    sendEmail,
    sendSignatureRequest,
    closeWithoutSignature,
    shareWhatsApp,
    previewing,
    sendingEmail,
    sendingSignatureRequest,
    closingWithoutSignature,
    sharingWhatsApp,
  };
}
