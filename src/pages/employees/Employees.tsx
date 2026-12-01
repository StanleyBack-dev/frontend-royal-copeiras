import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import {
  employeeUiCopy,
  renderEmployeeActions,
  useEmployeesList,
} from "@/features/employees";
import { useEmployeesContext } from "@/features/employees/context/useEmployeesContext";
import { employeeRoutePaths } from "@/router/navigation/paths";

export default function Employees() {
  const { employees, loading, pagination, setLimit, nextPage, prevPage } =
    useEmployeesContext();
  const { recordId, setRecordId, options, columns } = useEmployeesList();

  return (
    <ListPageTemplate
      title={employeeUiCopy.listing.title}
      description={employeeUiCopy.listing.description}
      actions={
        <NewRecordLink
          label={employeeUiCopy.listing.newAction}
          to={employeeRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(recordId)}
          onClear={() => setRecordId(null)}
        >
          <Combobox
            label="Funcionário"
            placeholder="Todos os funcionários"
            options={options}
            value={recordId}
            onSelect={setRecordId}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={employees.length === 0}
      emptyMessage={employeeUiCopy.listing.emptyMessage}
      pager={
        <ListPager
          pagination={pagination}
          loading={loading}
          onLimitChange={(limit) => void setLimit(limit)}
          onPrev={() => void prevPage()}
          onNext={() => void nextPage()}
        />
      }
    >
      <DataTable
        rows={employees}
        columns={columns}
        getId={(employee) => employee.idEmployees}
        renderActions={renderEmployeeActions}
      />
    </ListPageTemplate>
  );
}
