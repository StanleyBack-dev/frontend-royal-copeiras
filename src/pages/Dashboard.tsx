import { useMemo } from "react";
import {
  CalendarDays,
  Calculator,
  FileSignature,
  FileText,
  Percent,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import StatCard from "../components/molecules/StatCard";
import SectionCard from "../components/organisms/SectionCard";
import { PageHeader, Spinner } from "../design-system";
import {
  AttentionList,
  chartColors,
  PeriodFilter,
  PipelineBarChart,
  RevenueTrendChart,
  StatusBars,
  TrendBadge,
  useDashboardData,
  type StatusSlice,
} from "../features/dashboard";
import {
  budgetRoutePaths,
  contractRoutePaths,
  eventRoutePaths,
} from "../router";
import { formatCurrency, formatDateDisplay } from "../utils/format";

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toIsoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function ChartLoading() {
  return (
    <div className="grid h-64 place-items-center text-brand">
      <Spinner />
    </div>
  );
}

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="grid h-40 place-items-center text-center text-sm text-muted">
      {message}
    </div>
  );
}

export default function Dashboard() {
  const {
    loading,
    range,
    preset,
    setPreset,
    customStartDate,
    setCustomStartDate,
    customEndDate,
    setCustomEndDate,
    raw,
    financials,
    trends,
    conversionRate,
    averageTicket,
    budgetsCount,
    contractsCount,
    revenueTrend,
    pipelineTrend,
    budgetStatusBreakdown,
    contractStatusBreakdown,
  } = useDashboardData();

  const revenueComposition: StatusSlice[] = useMemo(
    () => [
      {
        label: "Líquido",
        value: financials.netRevenue,
        color: chartColors.net,
      },
      {
        label: "Custos dos eventos",
        value: financials.staffCost,
        color: chartColors.cost,
      },
    ],
    [financials.netRevenue, financials.staffCost],
  );

  const attention = useMemo(() => {
    const today = new Date();
    const in7Days = addDays(today, 7);
    const todayIso = toIsoDate(today);
    const in7DaysIso = toIsoDate(in7Days);

    const awaitingBudgets = raw.budgets.filter(
      (budget) => budget.status === "generated" || budget.status === "sent",
    );
    const pendingContracts = raw.contracts.filter(
      (contract) =>
        contract.status === "generated" ||
        contract.status === "pending_signature",
    );
    const upcomingEvents = raw.events
      .filter((event) => {
        const anchorDate = event.eventDates?.[0];
        return (
          !!anchorDate && anchorDate >= todayIso && anchorDate <= in7DaysIso
        );
      })
      .sort((left, right) =>
        (left.eventDates?.[0] ?? "").localeCompare(right.eventDates?.[0] ?? ""),
      );

    return {
      awaitingBudgets: awaitingBudgets.slice(0, 5),
      awaitingBudgetsTotal: awaitingBudgets.length,
      pendingContracts: pendingContracts.slice(0, 5),
      pendingContractsTotal: pendingContracts.length,
      upcomingEvents: upcomingEvents.slice(0, 5),
      upcomingEventsTotal: upcomingEvents.length,
    };
  }, [raw]);

  const hasRevenueData = revenueTrend.some(
    (point) => point.bruto !== 0 || point.liquido !== 0,
  );
  const hasPipelineData = pipelineTrend.some(
    (point) => point.orcamentos > 0 || point.contratos > 0,
  );

  return (
    <>
      <PageHeader title="Painel" description="Visão geral da empresa" />
      <div className="flex flex-col gap-6 lg:gap-8">
        <PeriodFilter
          preset={preset}
          onPresetChange={setPreset}
          customStartDate={customStartDate}
          customEndDate={customEndDate}
          onCustomStartDateChange={setCustomStartDate}
          onCustomEndDateChange={setCustomEndDate}
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            label="Faturamento bruto"
            value={loading ? "…" : formatCurrency(financials.grossRevenue)}
            sub="Receita total dos eventos do período"
            icon={<TrendingUp size={18} />}
            tone="brand"
          >
            {!loading ? <TrendBadge trend={trends.grossRevenue} /> : null}
          </StatCard>
          <StatCard
            label="Custos dos eventos"
            value={loading ? "…" : formatCurrency(financials.staffCost)}
            sub="Equipe, horas extras e gastos extras"
            icon={<Users size={18} />}
            tone="danger"
          >
            {!loading ? <TrendBadge trend={trends.staffCost} invert /> : null}
          </StatCard>
          <StatCard
            label="Faturamento líquido"
            value={loading ? "…" : formatCurrency(financials.netRevenue)}
            sub="Bruto menos os custos dos eventos"
            icon={<Wallet size={18} />}
            tone="success"
          >
            {!loading ? <TrendBadge trend={trends.netRevenue} /> : null}
          </StatCard>
          <StatCard
            label="Ticket médio por evento"
            value={loading ? "…" : formatCurrency(averageTicket)}
            sub="Faturamento bruto ÷ eventos do período"
            icon={<Calculator size={18} />}
            tone="accent"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            label="Orçamentos criados"
            value={loading ? "…" : String(budgetsCount)}
            sub="Emitidos no período"
            icon={<FileText size={18} />}
            tone="brand"
          >
            {!loading ? <TrendBadge trend={trends.budgetsCount} /> : null}
          </StatCard>
          <StatCard
            label="Contratos criados"
            value={loading ? "…" : String(contractsCount)}
            sub="Gerados no período"
            icon={<FileSignature size={18} />}
            tone="accent"
          >
            {!loading ? <TrendBadge trend={trends.contractsCount} /> : null}
          </StatCard>
          <StatCard
            label="Taxa de conversão"
            value={loading ? "…" : `${conversionRate.toFixed(1)}%`}
            sub="Contratos ÷ orçamentos no período"
            icon={<Percent size={18} />}
            tone="brand"
          >
            {!loading ? <TrendBadge trend={trends.conversionRate} /> : null}
          </StatCard>
          <StatCard
            label="Eventos no período"
            value={loading ? "…" : String(financials.eventsCount)}
            sub={`De ${formatDateDisplay(range.startDate)} até ${formatDateDisplay(range.endDate)}`}
            icon={<CalendarDays size={18} />}
            tone="brand"
          >
            {!loading ? <TrendBadge trend={trends.eventsCount} /> : null}
          </StatCard>
        </div>

        <SectionCard
          title="Precisa da minha atenção"
          description="Orçamentos aguardando retorno, contratos para assinar e eventos chegando."
        >
          {loading ? (
            <ChartLoading />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <AttentionList
                title="Orçamentos aguardando"
                emptyMessage="Nada aguardando retorno agora."
                items={attention.awaitingBudgets.map((budget) => ({
                  id: budget.idBudgets,
                  title: budget.budgetNumber,
                  detail: formatCurrency(budget.totalAmount),
                  to: budgetRoutePaths.edit(budget.idBudgets),
                }))}
                total={attention.awaitingBudgetsTotal}
                listPath={budgetRoutePaths.list}
              />
              <AttentionList
                title="Contratos para assinar"
                emptyMessage="Nenhum contrato pendente agora."
                items={attention.pendingContracts.map((contract) => ({
                  id: contract.idContracts,
                  title: contract.contractNumber,
                  detail: contract.budgetNumber,
                  to: contractRoutePaths.edit(contract.idContracts),
                }))}
                total={attention.pendingContractsTotal}
                listPath={contractRoutePaths.list}
              />
              <AttentionList
                title="Eventos nos próximos 7 dias"
                emptyMessage="Nenhum evento nos próximos 7 dias."
                items={attention.upcomingEvents.map((event) => ({
                  id: event.idEvents,
                  title:
                    event.leadName ||
                    event.customerName ||
                    event.eventNumber ||
                    "-",
                  detail: event.eventDates?.[0]
                    ? formatDateDisplay(event.eventDates[0])
                    : "-",
                  to: eventRoutePaths.detail(event.idEvents),
                }))}
                total={attention.upcomingEventsTotal}
                listPath={eventRoutePaths.list}
              />
            </div>
          )}
        </SectionCard>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <SectionCard
            title="Faturamento ao longo do período"
            description="Bruto vs líquido, agrupado automaticamente por dia, semana ou mês conforme o período."
            className="xl:col-span-2"
          >
            {loading ? (
              <ChartLoading />
            ) : hasRevenueData ? (
              <RevenueTrendChart data={revenueTrend} />
            ) : (
              <ChartEmpty message="Nenhum evento com faturamento no período selecionado." />
            )}
          </SectionCard>

          <SectionCard
            title="Composição do faturamento"
            description="Quanto do valor bruto sobra depois dos custos dos eventos."
          >
            {loading ? (
              <ChartLoading />
            ) : financials.grossRevenue > 0 ? (
              <StatusBars
                data={revenueComposition}
                total={financials.grossRevenue}
                formatValue={formatCurrency}
              />
            ) : (
              <ChartEmpty message="Sem faturamento no período selecionado." />
            )}
          </SectionCard>
        </div>

        <SectionCard
          title="Orçamentos x Contratos"
          description="Volume de orçamentos criados e contratos gerados por período."
        >
          {loading ? (
            <ChartLoading />
          ) : hasPipelineData ? (
            <PipelineBarChart data={pipelineTrend} />
          ) : (
            <ChartEmpty message="Nenhum orçamento ou contrato no período selecionado." />
          )}
        </SectionCard>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SectionCard title="Orçamentos por status">
            {loading ? (
              <ChartLoading />
            ) : budgetStatusBreakdown.length > 0 ? (
              <StatusBars data={budgetStatusBreakdown} />
            ) : (
              <ChartEmpty message="Nenhum orçamento no período selecionado." />
            )}
          </SectionCard>

          <SectionCard title="Contratos por status">
            {loading ? (
              <ChartLoading />
            ) : contractStatusBreakdown.length > 0 ? (
              <StatusBars data={contractStatusBreakdown} />
            ) : (
              <ChartEmpty message="Nenhum contrato no período selecionado." />
            )}
          </SectionCard>
        </div>
      </div>
    </>
  );
}
