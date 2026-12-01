import { useMemo } from "react";
import type { User } from "../../../api/users/schema";
import type { ComboboxOption } from "../../../design-system";
import { useRecordFilter } from "../../../hooks/list/useRecordFilter";
import { useRecordOptions } from "../../../hooks/list/useRecordOptions";
import { getUserTableColumns } from "../model/listing";
import { fetchUsers } from "../services/user.service";

function toOption(user: User): ComboboxOption {
  return {
    value: user.idUsers,
    label: user.name,
    description: user.email || undefined,
  };
}

export function useUsersList() {
  const { recordId, setRecordId } = useRecordFilter();
  const options = useRecordOptions(fetchUsers, toOption);
  const columns = useMemo(() => getUserTableColumns(), []);

  return { recordId, setRecordId, options, columns };
}
