import { useState, type ReactNode } from "react";
import { Check, ChevronRight, Copy, ScrollText } from "lucide-react";
import { Badge, cn, RowAction, type Tone } from "@/design-system";
import { contractRoutePaths } from "@/router/navigation/paths";
import { formatDateTimeDisplay } from "@/utils/format";
import { getContractStatusTone } from "../../contracts/model/status";
import {
  getClientSigner,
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
      <dd className="min-w-0 flex-1 break-words text-right text-sm text-fg">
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
    <div className="rounded-md bg-surface-muted p-3">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-semibold text-fg">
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

function ContractGroupRow({ group }: { group: SignatureContractGroup }) {
  const [open, setOpen] = useState(false);
  const signedCount = getSignedCount(group);
  const clientSigner = getClientSigner(group);
  const clientName = clientSigner?.signedByName || clientSigner?.signedByEmail;

  return (
    <li className="overflow-hidden rounded-lg border border-border bg-surface shadow-card">
      <div className="flex items-center gap-2 pr-3">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-2 py-3 pl-3 text-left"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-brand transition-transform",
              open && "rotate-90",
            )}
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold text-fg">
              {clientName || group.contractNumber}
            </span>
            <span className="mt-0.5 block truncate text-[13px] text-muted">
              {group.contractNumber} · {signedCount}/{group.signers.length}{" "}
              {group.signers.length === 1 ? "assinado" : "assinados"}
            </span>
          </span>
        </button>
        <Badge tone={getContractStatusTone(group.contractStatus)}>
          {getContractStatusLabel(group.contractStatus)}
        </Badge>
      </div>

      {open ? (
        <div className="grid gap-2 border-t border-border p-2.5 lg:grid-cols-2">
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
      </div>
    </li>
  );
}

interface SignatureGroupListProps {
  groups: SignatureContractGroup[];
}

export default function SignatureGroupList({
  groups,
}: SignatureGroupListProps) {
  return (
    <ul className="flex flex-col gap-2.5 md:p-2.5">
      {groups.map((group) => (
        <ContractGroupRow key={group.idContracts} group={group} />
      ))}
    </ul>
  );
}
