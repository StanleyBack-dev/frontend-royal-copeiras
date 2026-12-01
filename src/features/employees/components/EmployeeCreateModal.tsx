import { fetchAllPages } from "@/api/shared/fetch-all-pages";
import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/design-system";
import GenericForm from "@/components/organisms/GenericForm";
import type { Employee } from "@/api/employees/schema";
import type { Position } from "@/api/positions/schema";
import { getHttpErrorMessage } from "@/api/shared/http-error";
import { fetchPositions } from "@/features/positions/services/position.service";
import { useToast } from "@/shared/toast/useToast";
import { useEmployeeForm } from "../hooks/useEmployeeForm";
import { getEmployeeFormFields } from "../model/fields";
import {
  emptyEmployeeFormValues,
  type EmployeeFormValues,
} from "../model/form";
import { employeeUiCopy } from "../model/messages";
import { saveEmployee } from "../services/employee.service";

interface EmployeeCreateModalProps {
  /** Pre-fills the form, e.g. the gender a service slot requires. */
  initialValues?: Partial<EmployeeFormValues>;
  onClose: () => void;
  onCreated: (employee: Employee) => void;
}

// Stable reference: useEmployeeForm resets the form whenever this list changes.
const NO_EMPLOYEES: Employee[] = [];

/**
 * Same form, validation and payload as the Employees screen, rendered as a
 * modal so other modules (e.g. event staffing) can register someone inline.
 * Mount it only while open so each opening starts from a clean form.
 */
export default function EmployeeCreateModal({
  initialValues,
  onClose,
  onCreated,
}: EmployeeCreateModalProps) {
  const { showError, showSuccess } = useToast();
  const [positions, setPositions] = useState<Position[]>([]);
  const [saving, setSaving] = useState(false);
  const { form, errors, setForm, submit } = useEmployeeForm({
    mode: "create",
    employees: NO_EMPLOYEES,
  });

  useEffect(() => {
    if (initialValues) {
      setForm({ ...emptyEmployeeFormValues, ...initialValues });
    }
    // Applied once, on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let isMounted = true;

    void fetchAllPages(fetchPositions)
      .then((items) => {
        if (isMounted) setPositions(items);
      })
      .catch(() => {
        if (isMounted) setPositions([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const positionOptions = positions
    .filter((position) => position.isActive)
    .map((position) => ({
      value: position.idPositions,
      label: position.name,
    }));

  async function handleSubmit(event: FormEvent) {
    // Stop the submit from reaching any form that wraps the host page.
    event.preventDefault();
    event.stopPropagation();

    const result = submit(form);
    if (!result.success || !result.payload) {
      showError(
        employeeUiCopy.errors.invalidFormData,
        (result.errors || [employeeUiCopy.errors.invalidFormData]).join("\n"),
      );
      return;
    }

    setSaving(true);
    try {
      const employee = await saveEmployee({ formData: result.payload });
      showSuccess(employeeUiCopy.success.createEmployee);
      onCreated(employee);
    } catch (error) {
      showError(
        employeeUiCopy.errors.saveEmployeeFallback,
        getHttpErrorMessage(error, employeeUiCopy.errors.saveEmployeeFallback),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      busy={saving}
      size="lg"
      title={employeeUiCopy.form.createTitle}
    >
      <p className="mb-4">{employeeUiCopy.form.createInlineDescription}</p>
      <GenericForm<EmployeeFormValues>
        bare
        fields={getEmployeeFormFields(form, {
          isEditing: false,
          positionOptions,
        })}
        values={form}
        setValues={setForm}
        onSubmit={(event) => void handleSubmit(event)}
        errors={errors}
        saving={saving}
        onCancel={onClose}
      />
    </Modal>
  );
}
