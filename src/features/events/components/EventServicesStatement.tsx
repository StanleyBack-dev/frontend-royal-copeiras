import type { Event } from "@/api/events/schema";
import {
  getBudgetServiceDisplayLabel,
  inferBudgetServiceType,
  inferServiceGenderFromDescription,
  type BudgetServiceType,
} from "@/features/budgets/model/service-items";
import { eventUiCopy } from "../model/messages";
import { formatCurrencyBRL } from "../model/formatters";

type ServiceLine = Event["serviceBreakdown"][number];

interface EventServicesStatementProps {
  services: ServiceLine[];
  dayCount: number;
  dayLabel: (dayIndex: number) => string;
  displacementFee: number;
  discountTotal: number;
}

const copy = eventUiCopy.detail.statement;

function getServiceLabel(description: string, quantity: number): string {
  const serviceType = inferBudgetServiceType(description);
  if (!serviceType) return description || eventUiCopy.detail.assignment.service;

  const gender = inferServiceGenderFromDescription(
    description,
    serviceType as BudgetServiceType,
  );
  return getBudgetServiceDisplayLabel(serviceType, quantity, gender);
}

function ServiceRow({ service }: { service: ServiceLine }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="break-words font-medium text-fg">
          {getServiceLabel(service.serviceDescription ?? "", service.quantity)}
        </p>
        <p className="text-xs text-muted">
          {service.quantity} × {formatCurrencyBRL(service.unitPrice)}
        </p>
      </div>
      <p className="shrink-0 font-semibold tabular-nums text-fg">
        {formatCurrencyBRL(service.totalPrice)}
      </p>
    </div>
  );
}

export default function EventServicesStatement({
  services,
  dayCount,
  dayLabel,
  displacementFee,
  discountTotal,
}: EventServicesStatementProps) {
  if (services.length === 0) {
    return <p className="text-sm text-muted">{copy.empty}</p>;
  }

  const groups =
    dayCount > 1
      ? Array.from({ length: dayCount }, (_, dayIndex) => ({
          title: dayLabel(dayIndex),
          items: services.filter(
            (service) => (service.eventDateIndex ?? 0) === dayIndex,
          ),
        })).filter((group) => group.items.length > 0)
      : [{ title: "", items: services }];

  return (
    <div>
      <div className="divide-y divide-border">
        {groups.map((group, index) => (
          <div key={group.title || index} className="py-1">
            {group.title ? (
              <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-brand-ink">
                {group.title}
              </p>
            ) : null}
            <div className="divide-y divide-dashed divide-border">
              {group.items.map((service) => (
                <ServiceRow key={service.idBudgetItems} service={service} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 space-y-1.5 rounded-lg bg-surface-muted px-4 py-3 text-sm">
        <div className="flex items-center justify-between text-muted">
          <span>{copy.displacement}</span>
          <span className="tabular-nums">
            {formatCurrencyBRL(displacementFee)}
          </span>
        </div>
        {discountTotal > 0 ? (
          <div className="flex items-center justify-between text-danger">
            <span>{copy.discount}</span>
            <span className="tabular-nums">
              - {formatCurrencyBRL(discountTotal)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
