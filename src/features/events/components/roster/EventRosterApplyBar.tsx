import { memo, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import Button from "@/components/atoms/Button";
import ConfirmDialog from "@/components/molecules/ConfirmDialog";
import { eventUiCopy } from "../../model/messages";

const copy = eventUiCopy.detail.roster.apply;

interface EventRosterApplyBarProps {
  /** Confirmed holders that would go into slots. */
  holders: number;
  applying: boolean;
  /** Why applying is not possible now, shown instead of the hint. */
  blockedReason?: string;
  onApply: () => void;
}

// The step from the pre-event list to the paid team: confirmed holders go
// into the empty slots, the payment is entered afterwards.
function EventRosterApplyBar({
  holders,
  applying,
  blockedReason,
  onApply,
}: EventRosterApplyBarProps) {
  const [confirming, setConfirming] = useState(false);
  const reason = blockedReason ?? (holders === 0 ? copy.noHolders : undefined);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-brand/30 bg-brand/5 p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">{reason ?? copy.hint}</p>
      <Button
        type="button"
        className="shrink-0"
        onClick={() => setConfirming(true)}
        disabled={Boolean(reason) || applying}
      >
        <ClipboardCheck aria-hidden size={16} />
        {copy.button}
      </Button>

      <ConfirmDialog
        open={confirming}
        variant="warning"
        title={copy.confirmTitle}
        description={copy.confirmDescription.replace(
          "{count}",
          String(holders),
        )}
        confirmLabel={copy.confirm}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onApply();
        }}
      />
    </div>
  );
}

export default memo(EventRosterApplyBar);
