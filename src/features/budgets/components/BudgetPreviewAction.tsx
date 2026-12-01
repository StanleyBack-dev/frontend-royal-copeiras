import { FileText } from "lucide-react";
import type { Budget } from "../../../api/budgets/schema";
import { RowAction, type RowActionsVariant } from "../../../design-system";
import { useAuthSession } from "../../auth";
import { useBudgetPdfActions } from "../hooks/useBudgetPdfActions";

interface BudgetPreviewActionProps {
  budget: Budget;
  variant: RowActionsVariant;
}

export default function BudgetPreviewAction({
  budget,
  variant,
}: BudgetPreviewActionProps) {
  const { session } = useAuthSession();
  const { preview, previewing } = useBudgetPdfActions({
    userId: session?.user.idUsers || "",
    budgetId: budget.idBudgets,
    budgetNumber: budget.budgetNumber,
  });

  return (
    <RowAction
      variant={variant}
      label="Visualizar PDF"
      shortLabel="PDF"
      icon={<FileText aria-hidden />}
      onClick={() => void preview()}
      loading={previewing}
    />
  );
}
