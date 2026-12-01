import { useParams, useNavigate } from "react-router-dom";
import RecordFormTemplate from "@/components/templates/form/RecordFormTemplate";
import LoadingOverlay from "@/components/molecules/LoadingOverlay";
import {
  customerUiCopy,
  getCustomerFormFields,
  type CustomerFormValues,
  useCustomerForm,
} from "@/features/customers";
import { useCustomersContext } from "@/features/customers/context/useCustomersContext";
import { customerRoutePaths } from "@/router/navigation/paths";
import { useToast } from "@/shared/toast/useToast";

export default function CustomerForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, save, saving } = useCustomersContext();
  const { showError } = useToast();
  const { form, editing, errors, loadingCustomer, setForm, submit } =
    useCustomerForm({
      mode,
      id,
      customers,
    });

  async function handleSave(values: CustomerFormValues) {
    const result = submit(values);
    if (!result.success || !result.payload) {
      showError(
        customerUiCopy.errors.invalidFormData,
        (result.errors || [customerUiCopy.errors.invalidFormData]).join("\n"),
      );
      return;
    }
    if (!(await save(result.payload, editing))) return;

    navigate(customerRoutePaths.list);
  }

  return (
    <>
      <LoadingOverlay
        open={mode === "edit" && !editing && loadingCustomer}
        label="Carregando cliente..."
      />
      <RecordFormTemplate<CustomerFormValues>
        title={
          mode === "edit"
            ? customerUiCopy.form.editTitle
            : customerUiCopy.form.createTitle
        }
        values={form}
        setValues={setForm}
        fields={getCustomerFormFields(form, { isEditing: mode === "edit" })}
        onSubmit={handleSave}
        errors={errors}
        saving={saving}
        onCancel={() => navigate(customerRoutePaths.list)}
      />
    </>
  );
}
