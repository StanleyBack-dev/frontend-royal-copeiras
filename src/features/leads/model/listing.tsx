import { Calculator, Pencil } from "lucide-react";
import ActiveBadge from "../../../components/molecules/ActiveBadge";
import {
  Badge,
  ContactLink,
  RowAction,
  type ComboboxOption,
  type DataTableColumn,
  type RowActionsVariant,
  type Tone,
} from "../../../design-system";
import type { Lead } from "../../../api/leads/schema";
import {
  budgetRoutePaths,
  leadRoutePaths,
} from "../../../router/navigation/paths";
import { formatDateTimeDisplay } from "../../../utils/format";
import GenerateLinkAction from "../components/GenerateLinkAction";
import { leadUiCopy } from "./messages";

const { columns } = leadUiCopy.listing;

const STATUS_TONES: Record<Lead["status"], Tone> = {
  new: "info",
  qualified: "warning",
  won: "success",
  lost: "danger",
};

export function toLeadOption(lead: Lead): ComboboxOption {
  return {
    value: lead.idLeads,
    label: lead.name,
    description: lead.phone || lead.email || undefined,
  };
}

function getSourceLabel(source?: Lead["source"]) {
  return source ? leadUiCopy.form.sourceOptions[source] : "-";
}

export function renderLeadActions(lead: Lead, variant: RowActionsVariant) {
  return (
    <>
      <RowAction
        variant={variant}
        label={leadUiCopy.listing.actions.createBudget}
        shortLabel="Orçamento"
        icon={<Calculator aria-hidden />}
        to={`${budgetRoutePaths.create}?leadId=${lead.idLeads}`}
      />
      <GenerateLinkAction lead={lead} variant={variant} />
      <RowAction
        variant={variant}
        label={leadUiCopy.listing.actions.edit}
        icon={<Pencil aria-hidden />}
        to={leadRoutePaths.edit(lead.idLeads)}
      />
    </>
  );
}

export function getLeadTableColumns(): DataTableColumn<Lead>[] {
  return [
    {
      key: "name",
      label: columns.name,
      mobile: "title",
      render: (lead) => <span className="font-semibold">{lead.name}</span>,
    },
    {
      key: "source",
      label: columns.source,
      render: (lead) => getSourceLabel(lead.source),
    },
    {
      key: "phone",
      label: columns.phone,
      render: (lead) => <ContactLink type="phone" value={lead.phone} />,
    },
    {
      key: "email",
      label: columns.email,
      desktop: "detail",
      render: (lead) => <ContactLink type="email" value={lead.email} />,
    },
    {
      key: "status",
      label: columns.status,
      mobile: "control",
      render: (lead) => (
        <Badge tone={STATUS_TONES[lead.status]}>
          {leadUiCopy.form.options[lead.status]}
        </Badge>
      ),
    },
    {
      key: "isActive",
      label: columns.isActive,
      desktop: "detail",
      render: (lead) => <ActiveBadge active={lead.isActive} />,
    },
    {
      key: "createdAt",
      label: columns.createdAt,
      desktop: "detail",
      render: (lead) => formatDateTimeDisplay(lead.createdAt),
    },
    {
      key: "summary",
      label: columns.createdAt,
      desktop: "hidden",
      mobile: "subtitle",
      render: (lead) =>
        `${getSourceLabel(lead.source)} · ${formatDateTimeDisplay(lead.createdAt)}`,
    },
  ];
}
