import ListFiltersPanel from "@/components/molecules/ListFiltersPanel";
import ListPager from "@/components/molecules/ListPager";
import NewRecordLink from "@/components/molecules/NewRecordLink";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Combobox, DataTable } from "@/design-system";
import { userUiCopy, renderUserActions, useUsersList } from "@/features/users";
import { useUsersContext } from "@/features/users/context/useUsersContext";
import { userRoutePaths } from "@/router/navigation/paths";

export default function Users() {
  const { users, loading, pagination, setLimit, nextPage, prevPage } =
    useUsersContext();
  const { recordId, setRecordId, options, columns } = useUsersList();

  return (
    <ListPageTemplate
      title={userUiCopy.listing.title}
      description={userUiCopy.listing.description}
      actions={
        <NewRecordLink
          label={userUiCopy.listing.newAction}
          to={userRoutePaths.create}
        />
      }
      filters={
        <ListFiltersPanel
          hasActiveFilters={Boolean(recordId)}
          onClear={() => setRecordId(null)}
        >
          <Combobox
            label="Usuário"
            placeholder="Todos os usuários"
            options={options}
            value={recordId}
            onSelect={setRecordId}
          />
        </ListFiltersPanel>
      }
      loading={loading}
      isEmpty={users.length === 0}
      emptyMessage={userUiCopy.listing.emptyMessage}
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
        rows={users}
        columns={columns}
        getId={(user) => user.idUsers}
        renderActions={renderUserActions}
      />
    </ListPageTemplate>
  );
}
