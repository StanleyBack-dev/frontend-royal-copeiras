import { useState } from "react";
import { Link2 } from "lucide-react";
import type { Lead } from "../../../api/leads/schema";
import { getHttpErrorMessage } from "../../../api/shared/http-error";
import { generatePublicIntakeCode } from "../../../api/public-intake/methods";
import type { GeneratedPublicIntakeCode } from "../../../api/public-intake/schema";
import { RowAction, type RowActionsVariant } from "../../../design-system";
import { GeneratedCodeDialog } from "../../public-intake";
import { useToast } from "../../../shared/toast/useToast";

interface GenerateLinkActionProps {
  lead: Lead;
  variant: RowActionsVariant;
}

export default function GenerateLinkAction({
  lead,
  variant,
}: GenerateLinkActionProps) {
  const [generating, setGenerating] = useState(false);
  const [issued, setIssued] = useState<GeneratedPublicIntakeCode | null>(null);
  const { showError } = useToast();

  async function handleGenerate() {
    setGenerating(true);
    try {
      const result = await generatePublicIntakeCode();
      setIssued(result);
    } catch (error) {
      const message = getHttpErrorMessage(error, "Erro ao gerar código");
      showError("Erro ao gerar código", message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <RowAction
        variant={variant}
        label="Gerar link de orçamento para o cliente preencher"
        shortLabel="Link"
        icon={<Link2 aria-hidden />}
        onClick={() => void handleGenerate()}
        loading={generating}
      />
      {issued ? (
        <GeneratedCodeDialog
          issued={issued}
          leadName={lead.name}
          leadPhone={lead.phone}
          onClose={() => setIssued(null)}
        />
      ) : null}
    </>
  );
}
