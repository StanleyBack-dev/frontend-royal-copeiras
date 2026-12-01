import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import RecordFormTemplate from "@/components/templates/form/RecordFormTemplate";
import LoadingOverlay from "@/components/molecules/LoadingOverlay";
import {
  employeeUiCopy,
  getEmployeeFormFields,
  type EmployeeFormValues,
  useEmployeeForm,
} from "@/features/employees";
import { useEmployeesContext } from "@/features/employees/context/useEmployeesContext";
import { fetchPositions } from "@/features/positions/services/position.service";
import type { Position } from "@/api/positions/schema";
import { employeeRoutePaths } from "@/router/navigation/paths";
import { useToast } from "@/shared/toast/useToast";

export default function EmployeeForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, save, saving } = useEmployeesContext();
  const [positions, setPositions] = useState<Position[]>([]);
  const { showError } = useToast();
  const { form, editing, errors, loadingEmployee, setForm, submit } =
    useEmployeeForm({
      mode,
      id,
      employees,
    });

  useEffect(() => {
    let isMounted = true;

    void fetchAllPages(fetchPositions)
      .then((items) => {
        if (!isMounted) {
          return;
        }

        setPositions(items);
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setPositions([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const positionOptions = positions
    .filter(
      (position) =>
        position.isActive || position.idPositions === form.idPositions,
    )
    .map((position) => ({
      value: position.idPositions,
      label: position.name,
    }));

  async function handleSave(values: EmployeeFormValues) {
    const result = submit(values);

    if (!result.success || !result.payload) {
      showError(
        employeeUiCopy.errors.invalidFormData,
        (result.errors || [employeeUiCopy.errors.invalidFormData]).join("\n"),
      );
      return;
    }

    if (!(await save(result.payload, editing))) return;

    navigate(employeeRoutePaths.list);
  }

  return (
    <>
      <LoadingOverlay
        open={mode === "edit" && !editing && loadingEmployee}
        label="Carregando funcionário..."
      />
      <RecordFormTemplate<EmployeeFormValues>
        title={
          mode === "edit"
            ? employeeUiCopy.form.editTitle
            : employeeUiCopy.form.createTitle
        }
        values={form}
        setValues={setForm}
        fields={getEmployeeFormFields(form, {
          isEditing: mode === "edit",
          positionOptions,
        })}
        onSubmit={handleSave}
        errors={errors}
        saving={saving}
        onCancel={() => navigate(employeeRoutePaths.list)}
      />
    </>
  );
}
