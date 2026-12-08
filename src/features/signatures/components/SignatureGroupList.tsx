import { useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Copy,
  ScrollText,
} from "lucide-react";
import { Badge, cn, RowAction, type Tone } from "@/design-system";
import { contractRoutePaths } from "@/router/navigation/paths";
import { formatDateTimeDisplay } from "@/utils/format";
import { getContractStatusTone } from "../../contracts/model/status";
import { signatureUiCopy } from "../model/messages";
import {
  canConfirmSignature,
  getContractStatusLabel,
  getSignatureStatusLabel,
  getSignedCount,
  type SignatureContractGroup,
  type SignatureItem,
} from "../model/listing";

function signatureStatusTone(status?: string): Tone {
  const normalized = (status || "").trim().toLowerCase();
  if (normalized === "signed" || normalized === "completed") return "success";
  if (
    ["rejected", "declined", "cancelled", "canceled", "expired"].includes(
      normalized,
    )
  ) {
    return "danger";
  }
  return "warning";
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-soft">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 text-right text-sm text-fg [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-brand-ink"
    >
      {copied ? (
        <Check aria-hidden className="size-4" />
      ) : (
        <Copy aria-hidden className="size-4" />
      )}
      {copied ? "Copiado!" : "Copiar link"}
    </button>
  );
}

function SignerCard({ signer }: { signer: SignatureItem }) {
  return (
    <div className="min-w-0 rounded-md bg-surface-muted p-3">
      <div className="mb-1 flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
        <span className="min-w-0 text-sm font-semibold text-fg [overflow-wrap:anywhere]">
          {signer.signedByName || signer.signedByEmail || "Signatário"}
        </span>
        <Badge tone={signatureStatusTone(signer.signatureStatus)}>
          {getSignatureStatusLabel(signer.signatureStatus)}
        </Badge>
      </div>
      <dl className="divide-y divide-border">
        <DetailRow label="Documento" value={signer.signedByDocument || "-"} />
        <DetailRow label="E-mail" value={signer.signedByEmail || "-"} />
        <DetailRow
          label="Assinado em"
          value={signer.signedAt ? formatDateTimeDisplay(signer.signedAt) : "-"}
        />
        <DetailRow
          label="Link da assinatura"
          value={
            signer.signatureUrl ? (
              <CopyLinkButton url={signer.signatureUrl} />
            ) : (
              "-"
            )
          }
        />
      </dl>
    </div>
  );
}

interface ContractGroupRowProps {
  group: SignatureContractGroup;
  busy: boolean;
  onConfirmSignature: (group: SignatureContractGroup) => void;
}

function ContractGroupRow({
  group,
  busy,
  onConfirmSignature,
}: ContractGroupRowProps) {
  const [open, setOpen] = useState(false);
  const signedCount = getSignedCount(group);

  return (
    <li className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex min-h-16 w-full items-start gap-2 px-3 py-3 text-left sm:items-center"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-5 shrink-0 text-brand transition-transform",
            open && "rotate-90",
          )}
        />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span className="min-w-0 max-w-full">
            <span className="block text-[15px] font-semibold text-fg [overflow-wrap:anywhere]">
              {group.clientName || group.contractNumber}
            </span>
            <span className="mt-0.5 block text-[13px] text-muted [overflow-wrap:anywhere]">
              {group.contractNumber} · {signedCount}/{group.signers.length}{" "}
              {group.signers.length === 1 ? "assinado" : "assinados"}
            </span>
          </span>
          <Badge tone={getContractStatusTone(group.contractStatus)}>
            {getContractStatusLabel(group.contractStatus)}
          </Badge>
        </span>
      </button>

      {open ? (
        <div className="grid grid-cols-1 gap-2 border-t border-border p-2.5 lg:grid-cols-2">
          {group.signers.map((signer) => (
            <SignerCard key={signer.idSignatures} signer={signer} />
          ))}
        </div>
      ) : null}
      <div className="flex border-t border-border bg-surface-muted/60">
        <RowAction
          variant="bar"
          label="Abrir contrato"
          icon={<ScrollText aria-hidden />}
          to={contractRoutePaths.edit(group.idContracts)}
        />
        {canConfirmSignature(group) ? (
          <RowAction
            variant="bar"
            label={signatureUiCopy.confirm.action}
            icon={<BadgeCheck aria-hidden />}
            onClick={() => onConfirmSignature(group)}
            loading={busy}
          />
        ) : null}
      </div>
    </li>
  );
}

interface SignatureGroupListProps {
  groups: SignatureContractGroup[];
  updatingContractId: string | null;
  onConfirmSignature: (group: SignatureContractGroup) => void;
}

export default function SignatureGroupList({
  groups,
  updatingContractId,
  onConfirmSignature,
}: SignatureGroupListProps) {
  return (
    <ul className="flex flex-col gap-2.5 md:p-2.5">
      {groups.map((group) => (
        <ContractGroupRow
          key={group.idContracts}
          group={group}
          busy={updatingContractId === group.idContracts}
          onConfirmSignature={onConfirmSignature}
        />
      ))}
    </ul>
  );
}
